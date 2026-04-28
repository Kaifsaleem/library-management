import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import { addDays, format, isBefore, startOfToday, parseISO } from "date-fns";
import { BookOpen, Calendar, AlertCircle, CheckCircle } from "lucide-react";
import { queryClient } from "../../lib/queryClient";

const IssueBook = () => {
  const navigate = useNavigate();
  const [membershipId, setMembershipId] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);
  const [issueDate, setIssueDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [returnDate, setReturnDate] = useState(format(addDays(new Date(), 15), "yyyy-MM-dd"));
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Auto-populate return date when issue date changes
  useEffect(() => {
    if (issueDate) {
      const newReturnDate = addDays(new Date(issueDate), 15);
      setReturnDate(format(newReturnDate, "yyyy-MM-dd"));
    }
  }, [issueDate]);

  const { data: books } = useQuery({
    queryKey: ["available-books"],
    queryFn: async () => {
      const response = await api.get("/products?status=Available");
      return response.data.data.products;
    }
  });

  const { data: members } = useQuery({
    queryKey: ["active-members"],
    queryFn: async () => {
      const response = await api.get("/memberships?status=Active");
      return response.data.data.memberships;
    }
  });

  const mutation = useMutation({
    mutationFn: (newIssue) => api.post("/issues", newIssue),
    onSuccess: (res) => {
      // After creating issue request, we need to approve it to fulfill the "Issue" flow
      const issueId = res.data.data.issue.issueId;
      return api.patch(`/issues/${issueId}/approve`, { dueDate: returnDate });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      queryClient.invalidateQueries({ queryKey: ["report"] });
    },
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => navigate("/"), 2000);
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Failed to issue book.");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedBook || !membershipId || !issueDate || !returnDate) {
      setError("Please fill in all mandatory fields.");
      return;
    }

    const today = startOfToday();
    const selectedIssueDate = new Date(issueDate);
    if (isBefore(selectedIssueDate, today)) {
      setError("Issue date cannot be earlier than today.");
      return;
    }

    const maxReturnDate = addDays(selectedIssueDate, 15);
    if (new Date(returnDate) > maxReturnDate) {
      setError("Return date cannot be more than 15 days ahead of issue date.");
      return;
    }

    mutation.mutate({
      membershipId: parseInt(membershipId),
      productId: selectedBook.productId,
      remarks,
      finePerDay: 5 // Default fine
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Issue Book</h1>
        <p className="text-muted-foreground">Log a new book issue to a member.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-8 rounded-2xl space-y-6">
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20 animate-in fade-in zoom-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-green-500/10 text-green-500 text-sm border border-green-500/20 animate-in fade-in zoom-in">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <p>Book issued successfully! Redirecting...</p>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Book/Movie *</label>
            <select
              onChange={(e) => {
                const book = books?.find(b => b.productId === parseInt(e.target.value));
                setSelectedBook(book);
              }}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            >
              <option value="">Select an available item</option>
              {books?.map(book => (
                <option key={book.productId} value={book.productId}>{book.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Author Name (Auto-populated)</label>
            <input
              type="text"
              readOnly
              value={selectedBook?.authorName || ""}
              placeholder="Author will appear here"
              className="flex h-10 w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm text-muted-foreground cursor-not-allowed"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Select Member *</label>
            <select
              value={membershipId}
              onChange={(e) => setMembershipId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            >
              <option value="">Select a member</option>
              {members?.map(member => (
                <option key={member.membershipId} value={member.membershipId}>
                  {member.memberName} (ID: {member.membershipId})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Issue Date *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background/50 px-10 py-2 text-sm focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Return Date *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background/50 px-10 py-2 text-sm focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Remarks (Optional)</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Any additional notes..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-primary text-primary-foreground h-11 rounded-lg font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-primary/20"
        >
          {mutation.isPending ? (
            <div className="w-5 h-5 animate-spin border-2 border-primary-foreground border-t-transparent rounded-full" />
          ) : (
            <>
              <BookOpen className="w-4 h-4" />
              Confirm Issue
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default IssueBook;

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import { format } from "date-fns";
import { RotateCcw, Calendar, AlertCircle, Hash, Search } from "lucide-react";

const ReturnBook = () => {
  const navigate = useNavigate();
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [returnDate, setReturnDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");

  const { data: issues, isLoading } = useQuery({
    queryKey: ["active-issues"],
    queryFn: async () => {
      const response = await api.get("/issues?status=Active");
      return response.data.data.issues;
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedIssue) {
      setError("Please select an active issue to return.");
      return;
    }
    setError("");
    
    // As per instruction: "taken to the Pay Fine page, irrespective of whether fine is there or not."
    // We'll pass the issue details to the fine page
    navigate("/transactions/fine", { 
      state: { 
        issueId: selectedIssue.issueId,
        returnDate,
        remarks 
      } 
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Return Book</h1>
        <p className="text-muted-foreground">Identify the issued item and prepare for return.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-8 rounded-2xl space-y-6">
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20 animate-in fade-in zoom-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Active Issue *</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <select
                onChange={(e) => {
                  const issue = issues?.find(i => i.issueId === parseInt(e.target.value));
                  setSelectedIssue(issue);
                }}
                className="flex h-10 w-full rounded-md border border-input bg-background/50 px-10 py-2 text-sm focus:ring-2 focus:ring-primary appearance-none"
              >
                <option value="">Search by Member ID or Serial No</option>
                {issues?.map(issue => (
                  <option key={issue.issueId} value={issue.issueId}>
                    ID: {issue.issueId} | Member: {issue.membershipId} | Product ID: {issue.productId}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Serial No (Auto-populated)</label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  readOnly
                  value={selectedIssue?.productId || ""}
                  className="flex h-10 w-full rounded-md border border-input bg-muted/50 px-10 py-2 text-sm text-muted-foreground cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Issue Date (Auto-populated)</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  readOnly
                  value={selectedIssue?.issueDate ? format(new Date(selectedIssue.issueDate), "yyyy-MM-dd") : ""}
                  className="flex h-10 w-full rounded-md border border-input bg-muted/50 px-10 py-2 text-sm text-muted-foreground cursor-not-allowed"
                />
              </div>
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

          <div className="space-y-2">
            <label className="text-sm font-medium">Remarks (Optional)</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Return remarks..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-primary text-primary-foreground h-11 rounded-lg font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          <RotateCcw className="w-4 h-4" />
          Confirm Return
        </button>
      </form>
    </div>
  );
};

export default ReturnBook;

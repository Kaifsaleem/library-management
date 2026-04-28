import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import { format, differenceInDays } from "date-fns";
import { IndianRupee, AlertCircle, CheckCircle, ShieldCheck } from "lucide-react";
import { queryClient } from "../../lib/queryClient";
import { cn } from "../../lib/utils";

const FinePayment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};
  
  const [finePaid, setFinePaid] = useState(false);
  const [remarks, setRemarks] = useState(state.remarks || "");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [fineAmount, setFineAmount] = useState(0);

  const { data: issue, isLoading, isError } = useQuery({
    queryKey: ["issue", state.issueId],
    queryFn: async () => {
      if (!state.issueId) return null;
      // Fetching specifically by issueId
      const response = await api.get(`/issues/${state.issueId}`);
      const data = response.data.data;
      // Handle both list and single object response
      return data.issues ? data.issues[0] : data.issue;
    },
    enabled: !!state.issueId
  });

  const isValidDate = (dateStr) => {
    const d = new Date(dateStr);
    return d instanceof Date && !isNaN(d);
  };

  useEffect(() => {
    if (issue && state.returnDate && isValidDate(issue.dueDate) && isValidDate(state.returnDate)) {
      const dueDate = new Date(issue.dueDate);
      const actualReturnDate = new Date(state.returnDate);
      const daysOverdue = differenceInDays(actualReturnDate, dueDate);
      const calculatedFine = daysOverdue > 0 ? daysOverdue * (issue.finePerDay || 5) : 0;
      setFineAmount(calculatedFine);
    }
  }, [issue, state.returnDate]);

  const mutation = useMutation({
    mutationFn: async () => {
      // 1. Perform the return
      await api.patch(`/issues/${state.issueId}/return`);
      
      // 2. If there was a fine and it was marked as paid, mark it paid in the backend
      if (fineAmount > 0 && finePaid) {
        await api.patch(`/issues/${state.issueId}/fine-paid`);
      }
    },
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ["active-issues"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setTimeout(() => navigate("/"), 2000);
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Failed to process return.");
    }
  });

  const handleConfirm = (e) => {
    e.preventDefault();
    if (fineAmount > 0 && !finePaid) {
      setError("Please mark the fine as paid before confirming the return.");
      return;
    }
    setError("");
    mutation.mutate();
  };

  if (isLoading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  if (isError || (!issue && state.issueId)) {
    return (
      <div className="text-center py-20 glass-card rounded-2xl border border-destructive/20">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Issue Not Found</h2>
        <p className="text-muted-foreground mt-2">Could not retrieve the details for this return. Please try again.</p>
        <button onClick={() => navigate("/transactions/return")} className="mt-6 text-primary hover:underline">Back to Return</button>
      </div>
    );
  }

  if (!state.issueId) {
    return (
      <div className="text-center py-20 glass-card rounded-2xl">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold">No Active Return Session</h2>
        <p className="text-muted-foreground mt-2">Please initiate a return from the Return Book page.</p>
        <button 
          onClick={() => navigate("/transactions/return")}
          className="mt-6 text-primary hover:underline"
        >
          Go to Return Book
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Fine Payment</h1>
        <p className="text-muted-foreground">Review fine calculations and finalize the transaction.</p>
      </div>

      <form onSubmit={handleConfirm} className="glass-card p-8 rounded-2xl space-y-6">
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20 animate-in fade-in zoom-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-green-500/10 text-green-500 text-sm border border-green-500/20 animate-in fade-in zoom-in">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <p>Transaction completed successfully! Book returned.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Product ID</p>
            <p className="text-lg font-medium">{issue?.productId}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Member ID</p>
            <p className="text-lg font-medium">{issue?.membershipId}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Issue Date</p>
            <p className="text-lg font-medium">{isValidDate(issue?.issueDate) ? format(new Date(issue.issueDate), "PPP") : "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Due Date</p>
            <p className="text-lg font-medium">{isValidDate(issue?.dueDate) ? format(new Date(issue.dueDate), "PPP") : "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Return Date</p>
            <p className="text-lg font-medium">{isValidDate(state.returnDate) ? format(new Date(state.returnDate), "PPP") : "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider text-primary">Calculated Fine</p>
            <p className="text-2xl font-bold text-primary flex items-center gap-1">
              <IndianRupee className="w-5 h-5" />
              {fineAmount}
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-white/10">
          <div className="flex items-center space-x-3 p-4 rounded-xl bg-white/5 border border-white/10">
            <input
              type="checkbox"
              id="finePaid"
              checked={finePaid}
              onChange={(e) => setFinePaid(e.target.checked)}
              disabled={fineAmount === 0}
              className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="finePaid" className={cn(
              "text-sm font-medium cursor-pointer",
              fineAmount === 0 ? "text-muted-foreground italic" : "text-foreground"
            )}>
              {fineAmount === 0 ? "No fine to be paid" : "Confirm Fine Collected"}
            </label>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Remarks (Optional)</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-primary text-primary-foreground h-11 rounded-lg font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          {mutation.isPending ? (
            <div className="w-5 h-5 animate-spin border-2 border-primary-foreground border-t-transparent rounded-full" />
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              Complete Transaction
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default FinePayment;

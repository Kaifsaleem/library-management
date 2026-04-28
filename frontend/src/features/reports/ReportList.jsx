import { useQuery, useMutation } from "@tanstack/react-query";
import api from "../../api/axios";
import { format, addDays } from "date-fns";
import { Book, Film, Users, Calendar, AlertTriangle, FileText, Download, CheckCircle, XCircle } from "lucide-react";
import { cn } from "../../lib/utils";
import { queryClient } from "../../lib/queryClient";
import { handleApiError } from "../../utils/error-handler";
import { toast } from "sonner";

const ReportList = ({ type }) => {
  const approveMutation = useMutation({
    mutationFn: ({ id, dueDate }) => api.patch(`/issues/${id}/approve`, { dueDate }),
    onSuccess: () => {
      toast.success("Issue request approved successfully!");
      queryClient.invalidateQueries({ queryKey: ["report", type] });
    },
    onError: handleApiError
  });

  const rejectMutation = useMutation({
    mutationFn: (id) => api.patch(`/issues/${id}/reject`),
    onSuccess: () => {
      toast.success("Issue request rejected.");
      queryClient.invalidateQueries({ queryKey: ["report", type] });
    },
    onError: handleApiError
  });
  const { data, isLoading, error } = useQuery({
    queryKey: ["report", type],
    queryFn: async () => {
      let endpoint = "/products";
      const params = {};
      
      if (type === "books") params.isBook = true;
      if (type === "movies") params.isMovie = true;
      if (type === "memberships") endpoint = "/memberships";
      if (type === "active-issues") {
        endpoint = "/issues";
        params.status = "Active";
      }
      if (type === "overdue") {
        endpoint = "/issues/overdue";
      }
      if (type === "requests") {
        endpoint = "/issues";
        params.status = "Pending";
      }

      const response = await api.get(endpoint, { params });
      return response.data.data[Object.keys(response.data.data)[0]];
    }
  });

  const getTitle = () => {
    switch(type) {
      case "books": return "Master List of Books";
      case "movies": return "Master List of Movies";
      case "memberships": return "Master List of Memberships";
      case "active-issues": return "Active Issues";
      case "overdue": return "Overdue Returns";
      case "requests": return "Issue Requests";
      default: return "Report";
    }
  };

  const getIcon = () => {
    switch(type) {
      case "books": return <Book className="w-6 h-6 text-blue-400" />;
      case "movies": return <Film className="w-6 h-6 text-purple-400" />;
      case "memberships": return <Users className="w-6 h-6 text-green-400" />;
      case "active-issues": return <Calendar className="w-6 h-6 text-orange-400" />;
      case "overdue": return <AlertTriangle className="w-6 h-6 text-destructive" />;
      case "requests": return <FileText className="w-6 h-6 text-primary" />;
      default: return <FileText className="w-6 h-6" />;
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  if (error) {
    return <div className="p-8 text-center text-destructive bg-destructive/10 rounded-xl border border-destructive/20">Error loading report.</div>;
  }

  const columns = {
    books: ["productId", "name", "authorName", "category", "status", "cost", "procurementDate"],
    movies: ["productId", "name", "authorName", "category", "status", "cost", "procurementDate"],
    memberships: ["membershipId", "memberName", "contactNumber", "contactAddress", "aadharCardNo", "startDate", "endDate", "status", "amountPending"],
    "active-issues": ["issueId", "productId", "membershipId", "issueDate", "dueDate"],
    overdue: ["issueId", "productId", "membershipId", "issueDate", "dueDate", "fineAmount"],
    requests: ["issueId", "productId", "membershipId", "requestDate", "status", "actions"]
  };

  const currentColumns = columns[type] || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
            {getIcon()}
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{getTitle()}</h1>
            <p className="text-muted-foreground text-sm">Total Records: {data?.length || 0}</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition-all">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                {currentColumns.map(col => (
                  <th key={col} className="px-6 py-4 font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">
                    {col.replace(/([A-Z])/g, ' $1').trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data?.length > 0 ? (
                data.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors group">
                    {currentColumns.map(col => (
                      <td key={col} className="px-6 py-4">
                        {col.toLowerCase().includes("date") ? (
                          item[col] ? format(new Date(item[col]), "MMM dd, yyyy") : "-"
                        ) : col === "status" ? (
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase",
                            item[col] === "Available" || item[col] === "Active" ? "bg-green-500/10 text-green-500 border-green-500/20" : 
                            item[col] === "Issued" || item[col] === "Pending" ? "bg-orange-500/10 text-orange-500 border-orange-500/20" :
                            "bg-destructive/10 text-destructive border-destructive/20"
                          )}>
                            {item[col]}
                          </span>
                        ) : col === "cost" || col === "amountPending" || col === "fineAmount" ? (
                          <span className="font-mono">₹{item[col] || 0}</span>
                        ) : col === "actions" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => approveMutation.mutate({ 
                                id: item.issueId, 
                                dueDate: format(addDays(new Date(), 15), "yyyy-MM-dd") 
                              })}
                              disabled={approveMutation.isPending}
                              className="p-1.5 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors"
                              title="Approve"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => rejectMutation.mutate(item.issueId)}
                              disabled={rejectMutation.isPending}
                              className="p-1.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                              title="Reject"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          item[col]
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={currentColumns.length} className="px-6 py-12 text-center text-muted-foreground italic">
                    No records found for this report.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportList;

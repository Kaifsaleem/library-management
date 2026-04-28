import React, { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import { format, addMonths } from "date-fns";
import { UserPlus, UserCog, AlertCircle, CheckCircle, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { queryClient } from "../../lib/queryClient";
import { cn } from "../../lib/utils";
import { handleApiError } from "../../utils/error-handler";

const MembershipMaintenance = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState("add"); // 'add' or 'update'
  const [formData, setFormData] = useState({
    memberName: "",
    contactNumber: "",
    contactAddress: "",
    aadharCardNo: "",
    startDate: format(new Date(), "yyyy-MM-dd"),
    endDate: format(addMonths(new Date(), 6), "yyyy-MM-dd"),
    duration: "6", // '6', '12', '24' months
    membershipId: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Sync dates when duration or start date changes
  useEffect(() => {
    if (formData.startDate && formData.duration && mode === "add") {
      const newEndDate = addMonths(new Date(formData.startDate), parseInt(formData.duration));
      setFormData(prev => ({ ...prev, endDate: format(newEndDate, "yyyy-MM-dd") }));
    }
  }, [formData.startDate, formData.duration, mode]);

  // Fetch membership details for update
  const { data: member, refetch: refetchMember, isFetching: isFetchingMember } = useQuery({
    queryKey: ["member", formData.membershipId],
    queryFn: async () => {
      const response = await api.get(`/memberships/${formData.membershipId}`);
      return response.data.data.membership;
    },
    enabled: false,
  });

  useEffect(() => {
    if (member && mode === "update") {
      setFormData(prev => ({
        ...prev,
        memberName: member.memberName,
        contactNumber: member.contactNumber,
        contactAddress: member.contactAddress,
        aadharCardNo: member.aadharCardNo,
        startDate: format(new Date(member.startDate), "yyyy-MM-dd"),
        endDate: format(new Date(member.endDate), "yyyy-MM-dd"),
      }));
    }
  }, [member, mode]);

  const mutation = useMutation({
    mutationFn: (data) => {
      if (mode === "add") {
        return api.post("/memberships", {
          memberName: data.memberName,
          contactNumber: data.contactNumber,
          contactAddress: data.contactAddress,
          aadharCardNo: data.aadharCardNo,
          startDate: data.startDate,
          endDate: data.endDate,
        });
      } else {
        // Update / Extend
        return api.patch(`/memberships/${data.membershipId}`, {
          endDate: data.endDate,
          status: data.cancel ? "Inactive" : "Active"
        });
      }
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      queryClient.invalidateQueries({ queryKey: ["report"] });
      navigate("/success", { 
        state: { 
          message: mode === "add" ? "Member registered successfully!" : "Membership updated successfully!",
          title: "Membership Success"
        }
      });
    },
    onError: (err) => {
      handleApiError(err);
      setError(err.response?.data?.message || "Operation failed.");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    
    if (mode === "add") {
      if (!formData.memberName || !formData.contactNumber || !formData.contactAddress || !formData.aadharCardNo) {
        setError("All fields are mandatory.");
        return;
      }
    } else {
      if (!formData.membershipId) {
        setError("Membership Number is mandatory.");
        return;
      }
    }

    mutation.mutate(formData);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Membership Maintenance</h1>
          <p className="text-muted-foreground">Add new members or update existing memberships.</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
          <button
            onClick={() => setMode("add")}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all",
              mode === "add" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Add New
          </button>
          <button
            onClick={() => setMode("update")}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all",
              mode === "update" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Update Existing
          </button>
        </div>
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
            <p>{success}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mode === "update" && (
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium">Membership Number *</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Enter membership ID"
                  value={formData.membershipId}
                  onChange={(e) => setFormData({ ...formData, membershipId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => refetchMember()}
                  className="bg-accent text-accent-foreground px-4 py-2 rounded-md hover:opacity-90 flex items-center gap-2"
                >
                  {isFetchingMember ? <div className="w-4 h-4 animate-spin border-2 border-primary border-t-transparent rounded-full" /> : <Search className="w-4 h-4" />}
                  Fetch
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Full Name</label>
            <input
              type="text"
              readOnly={mode === "update"}
              placeholder="Enter member name..."
              value={formData.memberName}
              onChange={(e) => setFormData({ ...formData, memberName: e.target.value })}
              className={cn(
                "flex h-10 w-full rounded-md border border-input px-3 py-2 text-sm focus:ring-2 focus:ring-primary",
                mode === "update" ? "bg-muted/50 cursor-not-allowed" : "bg-background/50"
              )}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Contact Number *</label>
            <input
              type="text"
              readOnly={mode === "update"}
              placeholder="10 digits"
              maxLength={10}
              value={formData.contactNumber}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                if (val.length <= 10) {
                  setFormData({ ...formData, contactNumber: val });
                }
              }}
              className={cn(
                "flex h-10 w-full rounded-md border border-input px-3 py-2 text-sm focus:ring-2 focus:ring-primary",
                mode === "update" ? "bg-muted/50 cursor-not-allowed" : "bg-background/50"
              )}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-medium">Contact Address</label>
            <textarea
              readOnly={mode === "update"}
              placeholder="Full residential address"
              value={formData.contactAddress}
              onChange={(e) => setFormData({ ...formData, contactAddress: e.target.value })}
              className={cn(
                "flex min-h-[80px] w-full rounded-md border border-input px-3 py-2 text-sm focus:ring-2 focus:ring-primary",
                mode === "update" ? "bg-muted/50 cursor-not-allowed" : "bg-background/50"
              )}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Aadhar Card No *</label>
            <input
              type="text"
              readOnly={mode === "update"}
              placeholder="12 digits"
              maxLength={12}
              value={formData.aadharCardNo}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                if (val.length <= 12) {
                  setFormData({ ...formData, aadharCardNo: val });
                }
              }}
              className={cn(
                "flex h-10 w-full rounded-md border border-input px-3 py-2 text-sm focus:ring-2 focus:ring-primary",
                mode === "update" ? "bg-muted/50 cursor-not-allowed" : "bg-background/50"
              )}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Start Date *</label>
            <input
              type="date"
              readOnly={mode === "update"}
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className={cn(
                "flex h-10 w-full rounded-md border border-input px-3 py-2 text-sm focus:ring-2 focus:ring-primary",
                mode === "update" ? "bg-muted/50 cursor-not-allowed" : "bg-background/50"
              )}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">End Date *</label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-4">
            <label className="text-sm font-medium">
              {mode === "add" ? "Membership Duration *" : "Membership Extension *"}
            </label>
            <div className="flex flex-wrap gap-4">
              {[
                { label: "6 Months", value: "6" },
                { label: "1 Year", value: "12" },
                { label: "2 Years", value: "24" },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center space-x-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="duration"
                    value={opt.value}
                    checked={formData.duration === opt.value}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-4 h-4 text-primary bg-background border-input focus:ring-primary"
                  />
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {mode === "update" && (
            <div className="md:col-span-2 pt-4">
              <label className="flex items-center space-x-3 p-4 rounded-xl bg-destructive/5 border border-destructive/10 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={formData.cancel}
                  onChange={(e) => setFormData({ ...formData, cancel: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300 text-destructive focus:ring-destructive"
                />
                <div>
                  <p className="text-sm font-medium text-destructive">Cancel Membership</p>
                  <p className="text-xs text-muted-foreground">This will deactivate the membership after extension if selected.</p>
                </div>
              </label>
            </div>
          )}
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
              {mode === "add" ? <UserPlus className="w-4 h-4" /> : <UserCog className="w-4 h-4" />}
              {mode === "add" ? "Confirm Registration" : "Save Changes"}
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default MembershipMaintenance;

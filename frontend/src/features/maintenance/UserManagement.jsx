import React, { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import { Users, UserPlus, Shield, AlertCircle, CheckCircle, Search, Eye, EyeOff, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { queryClient } from "../../lib/queryClient";
import { cn } from "../../lib/utils";
import { handleApiError } from "../../utils/error-handler";

const UserManagement = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState("new"); // 'new' or 'existing'
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    password: "",
    isActive: true,
    isAdmin: false,
    userId: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { data: existingUser, refetch: refetchUser, isFetching: isFetchingUser } = useQuery({
    queryKey: ["manage-user", formData.userId],
    queryFn: async () => {
      const response = await api.get(`/users/${formData.userId}`);
      return response.data.data.user;
    },
    enabled: false,
  });

  useEffect(() => {
    if (existingUser && mode === "existing") {
      setFormData({
        ...formData,
        name: existingUser.name,
        isActive: existingUser.isActive,
        isAdmin: existingUser.role === "admin",
      });
    }
  }, [existingUser, mode]);

  const mutation = useMutation({
    mutationFn: (data) => {
      if (mode === "new") {
        return api.post("/users/signup", {
          name: data.name,
          password: data.password,
        });
      } else {
        return api.patch(`/users/${data.userId}`, {
          isActive: data.isActive,
          role: data.isAdmin ? "admin" : "user",
        });
      }
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      const userId = res.data.data.user.userId;
      navigate("/success", { 
        state: { 
          message: mode === "new" 
            ? `User created successfully! User ID is: ${userId}`
            : "User permissions updated successfully!",
          title: "User Management Success"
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

    if (!formData.name && mode === "new") {
      setError("Name is mandatory.");
      return;
    }
    if (mode === "new" && !formData.password) {
      setError("Password is required for new users.");
      return;
    }
    if (mode === "existing" && !formData.userId) {
      setError("User ID is required to update existing users.");
      return;
    }

    mutation.mutate(formData);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">User Management</h1>
          <p className="text-muted-foreground">Create new system users or manage permissions.</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
          <button
            onClick={() => setMode("new")}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all",
              mode === "new" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            New User
          </button>
          <button
            onClick={() => setMode("existing")}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all",
              mode === "existing" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Existing User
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
          {mode === "existing" && (
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium">User ID *</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Enter User ID"
                  value={formData.userId}
                  onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => refetchUser()}
                  className="bg-accent text-accent-foreground px-4 py-2 rounded-md hover:opacity-90 flex items-center gap-2"
                >
                  {isFetchingUser ? <div className="w-4 h-4 animate-spin border-2 border-primary border-t-transparent rounded-full" /> : <Search className="w-4 h-4" />}
                  Fetch
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Name *</label>
            <input
              type="text"
              readOnly={mode === "existing"}
              placeholder="Enter name..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={cn(
                "flex h-10 w-full rounded-md border border-input px-3 py-2 text-sm focus:ring-2 focus:ring-primary",
                mode === "existing" ? "bg-muted/50 cursor-not-allowed" : "bg-background/50"
              )}
            />
          </div>

          {mode === "new" && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Password *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background/50 px-10 py-2 text-sm focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="md:col-span-2 flex flex-col sm:flex-row gap-6 pt-4 border-t border-white/5">
            <label className="flex items-center space-x-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <div className="flex flex-col">
                <span className="text-sm font-medium group-hover:text-primary transition-colors">Active Status</span>
                <span className="text-xs text-muted-foreground">Toggle to enable/disable user access</span>
              </div>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={formData.isAdmin}
                onChange={(e) => setFormData({ ...formData, isAdmin: e.target.checked })}
                className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <div className="flex flex-col">
                <span className="text-sm font-medium group-hover:text-primary transition-colors">Administrator</span>
                <span className="text-xs text-muted-foreground">Grant full system management rights</span>
              </div>
            </label>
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
              {mode === "new" ? <UserPlus className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
              {mode === "new" ? "Create User" : "Update Permissions"}
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default UserManagement;

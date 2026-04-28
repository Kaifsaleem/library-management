import React, { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import { format } from "date-fns";
import { BookOpen, Film, AlertCircle, CheckCircle, Search, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { queryClient } from "../../lib/queryClient";
import { cn } from "../../lib/utils";
import { handleApiError } from "../../utils/error-handler";

const ProductsMaintenance = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState("add");
  const [formData, setFormData] = useState({
    type: "book", // 'book' or 'movie'
    name: "",
    authorName: "",
    category: "Science",
    cost: "",
    procurementDate: format(new Date(), "yyyy-MM-dd"),
    status: "Available",
    productId: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { data: product, refetch: refetchProduct, isFetching: isFetchingProduct } = useQuery({
    queryKey: ["product", formData.productId],
    queryFn: async () => {
      const response = await api.get(`/products/${formData.productId}`);
      return response.data.data.product;
    },
    enabled: false,
  });

  useEffect(() => {
    if (product && mode === "update") {
      setFormData({
        ...formData,
        type: product.isBook ? "book" : "movie",
        name: product.name,
        authorName: product.authorName,
        category: product.category,
        cost: product.cost,
        procurementDate: format(new Date(product.procurementDate), "yyyy-MM-dd"),
        status: product.status,
      });
    }
  }, [product, mode]);

  const mutation = useMutation({
    mutationFn: (data) => {
      const payload = {
        name: data.name,
        authorName: data.authorName,
        category: data.category,
        cost: parseFloat(data.cost),
        procurementDate: data.procurementDate,
        isBook: data.type === "book",
        isMovie: data.type === "movie",
        status: data.status,
      };

      if (mode === "add") {
        return api.post("/products", payload);
      } else {
        return api.patch(`/products/${data.productId}`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["report"] });
      navigate("/success", { 
        state: { 
          message: mode === "add" ? "Product added to catalog successfully!" : "Product details updated successfully!",
          title: "Product Success"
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

    if (!formData.name || !formData.authorName || !formData.cost || !formData.procurementDate) {
      setError("An error message to be thrown on the page if user does not enter all details and confirms the form.");
      return;
    }

    if (mode === "update" && !formData.productId) {
      setError("Serial No (Product ID) is mandatory for updates.");
      return;
    }

    mutation.mutate(formData);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Product Maintenance</h1>
          <p className="text-muted-foreground">Manage the library catalog of books and movies.</p>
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

        <div className="flex items-center space-x-8 pb-4 border-b border-white/5">
          <label className="flex items-center space-x-2 cursor-pointer group">
            <input
              type="radio"
              name="productType"
              checked={formData.type === "book"}
              onChange={() => setFormData({ ...formData, type: "book" })}
              className="w-4 h-4 text-primary bg-background border-input focus:ring-primary"
            />
            <span className={cn("text-sm transition-colors", formData.type === "book" ? "text-foreground font-medium" : "text-muted-foreground")}>
              Book
            </span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer group">
            <input
              type="radio"
              name="productType"
              checked={formData.type === "movie"}
              onChange={() => setFormData({ ...formData, type: "movie" })}
              className="w-4 h-4 text-primary bg-background border-input focus:ring-primary"
            />
            <span className={cn("text-sm transition-colors", formData.type === "movie" ? "text-foreground font-medium" : "text-muted-foreground")}>
              Movie
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mode === "update" && (
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium">Serial No (Product ID) *</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Enter product ID"
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => refetchProduct()}
                  className="bg-accent text-accent-foreground px-4 py-2 rounded-md hover:opacity-90 flex items-center gap-2"
                >
                  {isFetchingProduct ? <div className="w-4 h-4 animate-spin border-2 border-primary border-t-transparent rounded-full" /> : <Search className="w-4 h-4" />}
                  Fetch
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">{formData.type === "book" ? "Book Name *" : "Movie Name *"}</label>
            <input
              type="text"
              placeholder="Enter name..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{formData.type === "book" ? "Author Name *" : "Director Name *"}</label>
            <input
              type="text"
              placeholder="Name..."
              value={formData.authorName}
              onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            >
              <option value="Science">Science</option>
              <option value="Economics">Economics</option>
              <option value="Fiction">Fiction</option>
              <option value="Children">Children</option>
              <option value="Personal Development">Personal Development</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Cost (INR) *</label>
            <input
              type="number"
              placeholder="299"
              value={formData.cost}
              onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Date of Procurement *</label>
            <input
              type="date"
              value={formData.procurementDate}
              onChange={(e) => setFormData({ ...formData, procurementDate: e.target.value })}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
            >
              <option value="Available">Available</option>
              <option value="Issued">Issued</option>
              <option value="Lost">Lost</option>
            </select>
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
              {mode === "add" ? <BookOpen className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {mode === "add" ? "Confirm Add Product" : "Update Product Details"}
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ProductsMaintenance;

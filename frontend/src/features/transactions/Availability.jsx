import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import { Search, Book, Film, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "../../lib/utils";

const Availability = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [results, setResults] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState("");

  const { data, refetch, isFetching } = useQuery({
    queryKey: ["products", searchTerm, category],
    queryFn: async () => {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (category) params.category = category;
      const response = await api.get("/products", { params });
      return response.data.data.products;
    },
    enabled: false, // Don't fetch on mount
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm && !category) {
      setError("Please enter a book name or select a category to search.");
      return;
    }
    setError("");
    refetch().then((res) => {
      if (res.data) setResults(res.data);
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Check Availability</h1>
        <p className="text-muted-foreground">Search for books or movies in the library catalog.</p>
      </div>

      <form onSubmit={handleSearch} className="glass-card p-6 rounded-xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Book/Movie Name</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Enter title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background/50 px-10 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Categories</option>
              <option value="Science">Science</option>
              <option value="Economics">Economics</option>
              <option value="Fiction">Fiction</option>
              <option value="Children">Children</option>
              <option value="Personal Development">Personal Development</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="text-sm text-destructive font-medium animate-in fade-in slide-in-from-top-1">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isFetching}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {isFetching ? (
            <div className="w-4 h-4 animate-spin border-2 border-primary-foreground border-t-transparent rounded-full" />
          ) : (
            <Search className="w-4 h-4" />
          )}
          Search Catalog
        </button>
      </form>

      {results.length > 0 && (
        <div className="glass-card rounded-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Author/Director</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Select</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {results.map((item) => (
                <tr key={item.productId} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    {item.isBook ? (
                      <div className="flex items-center gap-2 text-blue-400">
                        <Book className="w-4 h-4" /> <span>Book</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-purple-400">
                        <Film className="w-4 h-4" /> <span>Movie</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-medium">{item.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{item.authorName}</td>
                  <td className="px-6 py-4">
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
                      item.status === "Available" 
                        ? "bg-green-500/10 text-green-500 border-green-500/20" 
                        : "bg-destructive/10 text-destructive border-destructive/20"
                    )}>
                      {item.status === "Available" ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {item.status}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="radio"
                      name="selected-book"
                      checked={selectedId === item.productId}
                      onChange={() => setSelectedId(item.productId)}
                      className="w-4 h-4 text-primary bg-background border-input focus:ring-primary focus:ring-offset-background"
                      disabled={item.status !== "Available"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Availability;

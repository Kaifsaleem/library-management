import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import { cn } from "./lib/utils";
import Login from "./pages/Login";
import { Toaster } from "sonner";
import { useAuth } from "./context/AuthContext";

// Feature Components
import Availability from "./features/transactions/Availability";
import IssueBook from "./features/transactions/IssueBook";
import ReturnBook from "./features/transactions/ReturnBook";
import FinePayment from "./features/transactions/FinePayment";
import MembershipMaintenance from "./features/maintenance/MembershipMaintenance";
import ProductsMaintenance from "./features/maintenance/ProductsMaintenance";
import UserManagement from "./features/maintenance/UserManagement";
import ReportList from "./features/reports/ReportList";
import SuccessPage from "./pages/SuccessPage";

import { useQuery } from "@tanstack/react-query";
import api from "./api/axios";
import { Book, Film, Calendar, Search } from "lucide-react";

const Dashboard = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = React.useState("");

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const response = await api.get("/products");
      return response.data.data.products;
    }
  });

  const filteredProducts = products?.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="glass-card p-12 rounded-3xl text-center space-y-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-purple-500/5 -z-10" />
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
          Welcome, {user?.name}
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Manage your library resources, track issues, and maintain memberships with our premium management suite.
        </p>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Library Catalog</h2>
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by title, author, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-input bg-background/50 px-10 py-2 text-sm focus:ring-2 focus:ring-primary transition-all"
            />
          </div>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-white/5 text-muted-foreground font-medium uppercase tracking-wider text-xs border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">Item</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Author/Director</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Procured</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-6 py-4 bg-white/2" />
                    </tr>
                  ))
                ) : filteredProducts?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-muted-foreground">
                      No products found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredProducts?.map((product) => (
                    <tr key={product.productId} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "p-2 rounded-lg",
                            product.isBook ? "bg-blue-500/10 text-blue-500" : "bg-purple-500/10 text-purple-500"
                          )}>
                            {product.isBook ? <Book className="w-4 h-4" /> : <Film className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="font-semibold">{product.name}</p>
                            <p className="text-xs text-muted-foreground font-mono">ID: {product.productId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-xs font-medium border border-white/10">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {product.authorName}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2.5 py-0.5 rounded-full text-xs font-medium border",
                          product.status === "Available" 
                            ? "bg-green-500/10 text-green-500 border-green-500/20" 
                            : product.status === "Issued"
                            ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                            : "bg-destructive/10 text-destructive border-destructive/20"
                        )}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                        {product.procurementDate && new Date(product.procurementDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminRoute = ({ children }) => {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  return isAdmin ? children : <Navigate to="/" />;
};

function App() {
  return (
    <>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={<Layout><Dashboard /></Layout>} />
      <Route path="/success" element={<Layout><SuccessPage /></Layout>} />
      
      {/* Maintenance - Admin Only */}
      <Route path="/maintenance/membership" element={<AdminRoute><Layout><MembershipMaintenance /></Layout></AdminRoute>} />
      <Route path="/maintenance/products" element={<AdminRoute><Layout><ProductsMaintenance /></Layout></AdminRoute>} />
      <Route path="/maintenance/users" element={<AdminRoute><Layout><UserManagement /></Layout></AdminRoute>} />
      
      {/* Reports */}
      <Route path="/reports/books" element={<Layout><ReportList type="books" /></Layout>} />
      <Route path="/reports/movies" element={<Layout><ReportList type="movies" /></Layout>} />
      <Route path="/reports/memberships" element={<Layout><ReportList type="memberships" /></Layout>} />
      <Route path="/reports/active-issues" element={<Layout><ReportList type="active-issues" /></Layout>} />
      <Route path="/reports/overdue" element={<Layout><ReportList type="overdue" /></Layout>} />
      <Route path="/reports/requests" element={<Layout><ReportList type="requests" /></Layout>} />
      
      {/* Transactions */}
      <Route path="/transactions/availability" element={<Layout><Availability /></Layout>} />
      <Route path="/transactions/issue" element={<Layout><IssueBook /></Layout>} />
      <Route path="/transactions/return" element={<Layout><ReturnBook /></Layout>} />
      <Route path="/transactions/fine" element={<Layout><FinePayment /></Layout>} />
      
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
    </>
  );
}

export default App;

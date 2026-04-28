import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle, ArrowRight } from "lucide-react";

const SuccessPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { message, title } = location.state || { 
    message: "Transaction has been processed successfully.",
    title: "Success!"
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in zoom-in duration-500">
      <div className="relative">
        <div className="absolute inset-0 bg-green-500/20 blur-[60px] rounded-full animate-pulse"></div>
        <CheckCircle className="w-24 h-24 text-green-500 relative z-10" />
      </div>
      
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
        <p className="text-xl text-muted-foreground max-w-md mx-auto">
          {message}
        </p>
      </div>

      <div className="pt-8 flex flex-col items-center gap-4">
        <p className="text-sm text-muted-foreground animate-pulse">
          Redirecting to dashboard in 3 seconds...
        </p>
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/20"
        >
          Go to Dashboard
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default SuccessPage;

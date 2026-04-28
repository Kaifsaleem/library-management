import { toast } from "sonner";

export const handleApiError = (error) => {
  const data = error.response?.data;
  
  if (data?.status === "fail" && data?.errors) {
    // Handle validation errors
    Object.entries(data.errors).forEach(([field, message]) => {
      toast.error(`${field}: ${message}`, {
        description: data.message || "Validation failed"
      });
    });
  } else if (data?.message) {
    // Handle generic error message
    toast.error(data.message);
  } else {
    // Fallback
    toast.error("An unexpected error occurred. Please try again.");
  }
};

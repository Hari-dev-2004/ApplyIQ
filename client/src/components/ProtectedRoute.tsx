import { Navigate } from "react-router-dom";
import { TokenManager } from "@/lib/api";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const token = TokenManager.getAccessToken();
  
  if (!token) {
    // Redirect to login if no token
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

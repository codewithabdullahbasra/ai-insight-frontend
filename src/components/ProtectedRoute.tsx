import { Navigate } from "react-router-dom";
import { useStore } from "@/store/useStore";
import { Role } from "@/lib/types";

export const ProtectedRoute = ({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: Role;
}) => {
  const user = useStore((s) => s.currentUser);
  if (!user) return <Navigate to="/auth" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
};

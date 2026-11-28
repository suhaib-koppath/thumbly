import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthProvider";
export default function AdminProtectedRoute() {
  const { admin } = useAdminAuth();
  const location = useLocation();
  if (!admin)
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    );
  return <Outlet />;
}

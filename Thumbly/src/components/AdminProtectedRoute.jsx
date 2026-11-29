import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthProvider";
import { useAuth } from "../context/authContext";

const ADMIN_ROLES = ["Admin", "Super Admin"];

export default function AdminProtectedRoute() {
  const { user: admin, userloading } = useAuth();
  const location = useLocation();
  if (userloading) return null;
  const isAdminOrSuperAdmin = (admin) => {
    if (!admin?.role) return false;
    return ADMIN_ROLES.includes(admin.role);
  };
  if (!isAdminOrSuperAdmin(admin))
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    );
  return <Outlet />;
}

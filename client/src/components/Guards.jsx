import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { PageLoader } from "./ui";

export function RequireRole({ roles }) {
  const { user, loading } = useSelector((s) => s.auth);
  const loc = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

export function GuestOnly() {
  const { user, loading } = useSelector((s) => s.auth);
  if (loading) return <PageLoader />;
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : user.role === "seller" ? "/seller" : "/"} replace />;
  return <Outlet />;
}

import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, requireAdmin = false }) {
  const location = useLocation();
  let account = null;
  try {
    account = JSON.parse(localStorage.getItem("dahlia-account"));
  } catch {
    account = null;
  }

  const token = localStorage.getItem("dahlia-token");
  if (!token || !account) {
    return <Navigate to="/account" replace state={{ from: location.pathname }} />;
  }
  if (requireAdmin && account.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default ProtectedRoute;
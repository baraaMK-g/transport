import { Navigate } from "react-router-dom";

function getDashboard(role) {
  if (role === "ADMIN") return "/admin";
  if (role === "TRANSPORT_COMPANY") return "/company";
  return "/passenger";
}

export default function ProtectedRoute({ children, role }) {
  let user = null;
  try {
    const stored = localStorage.getItem("user");
    if (stored) user = JSON.parse(stored);
  } catch {}
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={getDashboard(user.role)} replace />;
  return children;
}

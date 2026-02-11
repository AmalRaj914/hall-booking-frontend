import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, role }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const userRole = localStorage.getItem("role");

  // If not logged in
  if (!isLoggedIn) {
    return <Navigate to="/" />;
  }

  // If role mismatch
  if (role !== userRole) {
    return <Navigate to="/" />;
  }

  return children;
}

export default ProtectedRoute;

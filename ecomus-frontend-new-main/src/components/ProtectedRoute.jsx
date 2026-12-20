import { Navigate, useLocation } from "react-router-dom";
import { gettoken } from "../Localstorage/Store";

/**
 * Guards routes that require a signed-in user.
 * Unauthenticated visitors are redirected to /login, and the page they
 * originally wanted is kept in `state.from` so login can return them there.
 */
export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const token = gettoken();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

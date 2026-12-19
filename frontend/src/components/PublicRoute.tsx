import AuthContext from "../context/authContext.ts";
import { useContext } from "react";
import { Navigate } from "react-router";
import { Outlet } from "react-router";
function PublicRoutes() {
  const contextData = useContext(AuthContext);
  if (!contextData) {
    throw new Error("Context does not exist");
  }
  const { user, loading } = contextData;

  // Wait until authentication check is complete
  if (loading === true) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-black text-white">
        <p className="text-xl font-semibold">Loading...</p>
      </div>
    );
  }

  // Redirect authenticated users to dashboard
  else if (user !== null) {
    return <Navigate to="/dashboard" replace />;
  }

  // Allow unauthenticated users
  else {
    return <Outlet></Outlet>;
  }
}

export default PublicRoutes;

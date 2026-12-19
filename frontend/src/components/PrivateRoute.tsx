import { useContext } from "react";
import AuthContext from "../context/authContext";
import { Navigate } from "react-router";
import { Outlet } from "react-router";
import Chatbot from "./Chatbot";

function PrivateRoute() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("Context does not exist");
  }
  const { user, loading } = context;
  if (loading === true) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-black text-white">
        <p className="text-xl font-semibold">Loading...</p>
      </div>
    );
    // Redirect Unauthenticate Users
  } else if (user === null) {
    return <Navigate to="/login" replace></Navigate>;
    // Allow the autheticated Users
  } else {
    return (
      <>
        <Outlet />
        <Chatbot />
      </>
    );
  }
}

export default PrivateRoute;

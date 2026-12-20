import { useContext } from "react";
import AuthContext from "../context/authContext";
import { Navigate } from "react-router";
import { Outlet } from "react-router";
import Chatbot from "./Chatbot";
import LoadingScreen from "./LoadingScreen";

function PrivateRoute() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("Context does not exist");
  }
  const { user, loading } = context;
  if (loading === true) {
    return <LoadingScreen />;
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

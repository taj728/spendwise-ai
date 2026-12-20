import { useContext, useState } from "react";
import { useNavigate } from "react-router";

import AuthContext from "../context/authContext";
import apiRequest from "../services/api";

function Header() {
  const contextData = useContext(AuthContext);

  if (!contextData) {
    throw new Error("AuthContext is not available");
  }

  const { user, setUser } = contextData;

  const navigate = useNavigate();

  const [logoutLoading, setLogoutLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      setError("");

      await apiRequest("/auth/logout", "POST");

      setUser(null);
      navigate("/login", { replace: true });
    } catch {
      setError("Unable to logout. Please try again.");
    } finally {
      setLogoutLoading(false);
    }
  };

  return (
    <header className="mb-8 flex flex-col justify-between gap-5 border-b border-[#e9ede7] pb-6 sm:flex-row sm:items-center">
      {/* Welcome Message */}
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.15em] text-[#89938b]">
          YOUR FINANCIAL SPACE
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202c25] sm:text-3xl">
          Welcome back, {user?.name || "User"}!
        </h1>

        <p className="mt-2 text-sm text-[#89938b]">
          Here's what's happening with your finances today.
        </p>
      </div>

      {/* Desktop Profile */}
      <div className="hidden shrink-0 items-center gap-3 sm:flex">
        {/* Avatar */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#dce7dc] bg-[#eaf0e9] text-lg font-bold text-[#294b3a]">
          {user?.name?.trim().charAt(0).toUpperCase() || "U"}
        </div>

        {/* User Details */}
        <div className="min-w-0">
          <p className="max-w-40 truncate text-sm font-semibold text-[#29352c]">
            {user?.name || "User"}
          </p>

          <p className="max-w-40 truncate text-xs text-[#929b92]">
            {user?.email || ""}
          </p>
        </div>

        {/* Desktop Logout */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={logoutLoading}
          className="ml-3 rounded-xl border cursor-pointer border-[#e9ede7] px-4 py-2.5 text-sm font-semibold text-[#526057] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {logoutLoading ? "Logging out..." : "Logout"}
        </button>
      </div>

      {/* Logout Error */}
      {error && <p className="text-sm text-red-500 sm:text-right">{error}</p>}
    </header>
  );
}

export default Header;

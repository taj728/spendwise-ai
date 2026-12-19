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

  const [logoutLoading, setLogoutLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    try {
      setLogoutLoading(true);
      setError(null);

      await apiRequest("/auth/logout", "POST");

      setUser(null);
      navigate("/login", { replace: true });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLogoutLoading(false);
    }
  }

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

      {/* Profile */}
      <div className="flex w-full items-center gap-3 rounded-2xl border border-[#e9ede7] bg-white p-3 sm:w-auto sm:shrink-0 sm:border-0 sm:bg-transparent sm:p-0">
        {/* Avatar */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#dce7dc] bg-[#eaf0e9] text-lg font-bold text-[#294b3a]">
          {user?.name?.trim().charAt(0).toUpperCase() || "U"}
        </div>

        {/* User Details */}
        <div className="min-w-0 flex-1 sm:flex-initial">
          <p className="max-w-[140px] truncate text-sm font-semibold text-[#29352c] sm:max-w-40">
            {user?.name || "User"}
          </p>

          <p className="max-w-[140px] truncate text-xs text-[#929b92] sm:max-w-40">
            {user?.email || ""}
          </p>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={logoutLoading}
          className="ml-auto flex shrink-0 items-center gap-2 rounded-xl border border-[#e9ede7] bg-white px-3 py-2.5 text-xs font-semibold whitespace-nowrap text-[#56645a] transition hover:border-[#e5c5b7] hover:bg-[#f9ece7] hover:text-[#cf7654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e58a63] disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>

          {logoutLoading ? "Logging out..." : "Logout"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </header>
  );
}

export default Header;

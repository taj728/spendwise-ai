import { useContext, useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router";

import AuthContext from "../context/authContext";
import apiRequest from "../services/api";

type IconName =
  | "dashboard"
  | "transactions"
  | "categories"
  | "budgets"
  | "goals"
  | "reports";

interface NavItem {
  label: string;
  path: string;
  icon: IconName;
}

const navItems: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
  { label: "Transactions", path: "/transactions", icon: "transactions" },
  { label: "Categories", path: "/categories", icon: "categories" },
  { label: "Budgets", path: "/budgets", icon: "budgets" },
  { label: "Savings Goals", path: "/goals", icon: "goals" },
  { label: "Reports", path: "/reports", icon: "reports" },
];

function Icon({ name }: { name: IconName }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
      );

    case "transactions":
      return (
        <svg {...props}>
          <path d="M4 7h15l-3-3" />
          <path d="M20 17H5l3 3" />
          <path d="M19 7l-3 3" />
          <path d="M5 17l3-3" />
        </svg>
      );

    case "categories":
      return (
        <svg {...props}>
          <path d="M20 13.5 13.5 20a2 2 0 0 1-2.8 0L4 13.3V4h9.3l6.7 6.7a2 2 0 0 1 0 2.8Z" />
          <circle cx="8.5" cy="8.5" r="1.2" />
        </svg>
      );

    case "budgets":
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18" />
          <path d="M7 15h4" />
          <path d="M16 15h1" />
        </svg>
      );

    case "goals":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5.5" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      );

    case "reports":
      return (
        <svg {...props}>
          <path d="M4 20V10" />
          <path d="M10 20V4" />
          <path d="M16 20v-7" />
          <path d="M22 20H2" />
        </svg>
      );
  }
}

function LogoutIcon() {
  return (
    <svg
      width="20"
      height="20"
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
  );
}

function Sidebar() {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [logoutLoading, setLogoutLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const contextData = useContext(AuthContext);
  const navigate = useNavigate();

  if (!contextData) {
    throw new Error("AuthContext is not available");
  }

  const { user, setUser } = contextData;
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  async function handleLogout() {
    try {
      setLogoutLoading(true);
      setError(null);

      await apiRequest("/auth/logout", "POST");

      setUser(null);
      setMenuOpen(false);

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
    <>
      {/* Mobile Top Header */}
      <div className="flex items-center justify-between border-b border-[#e8ece6] bg-[#fbfcf9] px-4 py-4 sm:px-5 lg:hidden">
        <Link to="/dashboard" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl rounded-bl-sm bg-[#294b3a] font-serif text-2xl italic text-white">
            s
          </span>

          <span className="text-xl font-bold tracking-tight text-[#202c25]">
            spendwise
            <span className="ml-1 text-sm font-bold text-[#e58a63]">AI</span>
          </span>
        </Link>

        {/* Hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#294b3a] transition hover:bg-[#eaf0e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e58a63]"
        >
          {menuOpen ?
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          : <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          }
        </button>
      </div>

      {/* Mobile Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex h-dvh w-72 shrink-0 flex-col border-l overflow-y-auto border-[#e8ece6] bg-[#fbfcf9] px-5 py-5 transition-transform duration-300 ease-in-out lg:sticky lg:left-auto lg:right-auto lg:top-0 lg:h-screen lg:translate-x-0 lg:border-l-0 lg:border-r lg:px-5 lg:py-8 ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between">
          <Link
            to="/dashboard"
            onClick={() => setMenuOpen(false)}
            className="flex w-fit items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl rounded-bl-sm bg-[#294b3a] font-serif text-2xl italic text-white">
              s
            </span>

            <span className="text-xl font-bold tracking-tight text-[#202c25]">
              spendwise
              <span className="ml-1 text-sm font-bold text-[#e58a63]">AI</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#778078] hover:bg-[#eaf0e9] lg:hidden"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Mobile User Profile */}
        <div className="mb-5 mt-6 flex items-center gap-3 border-b border-[#e8ece6] px-3 pb-5 sm:hidden">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#dce7dc] bg-[#eaf0e9] text-lg font-bold text-[#294b3a]">
            {user?.name?.trim().charAt(0).toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#29352c]">
              {user?.name || "User"}
            </p>

            <p className="break-all text-xs text-[#929b92]">
              {user?.email || ""}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-8 sm:mt-8" aria-label="Main navigation">
          <p className="mb-3 hidden pl-3 text-[10px] font-bold tracking-[0.18em] text-[#929b92] lg:block">
            WORKSPACE
          </p>

          <ul className="flex flex-col gap-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === "/dashboard"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `relative flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 hover:bg-[#f0f3ee] hover:text-[#294b3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e58a63] ${
                      isActive ?
                        "bg-[#eaf0e9] font-semibold text-[#294b3a] before:absolute before:top-3 before:bottom-3 before:left-0 before:w-[3px] before:rounded-full before:bg-[#e58a63]"
                      : "text-[#778078]"
                    }`
                  }
                >
                  <span className="shrink-0">
                    <Icon name={item.icon} />
                  </span>

                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Mobile Only Logout */}
          <div className="mt-3 border-t border-[#e8ece6] pt-3 lg:hidden">
            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutLoading}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#778078] transition hover:bg-[#f9ece7] hover:text-[#cf7654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e58a63] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogoutIcon />
              {logoutLoading ? "Logging out..." : "Logout"}
            </button>

            {error && (
              <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}
          </div>
        </nav>

        {/* Desktop Bottom Section */}
        <div className="mt-auto hidden lg:block">
          <div className="rounded-2xl border border-[#e9e6dc] bg-[#f1f0e9] p-5">
            <p className="text-[10px] font-bold tracking-[0.15em] text-[#8b8a7e]">
              YOUR FINANCES
            </p>

            <p className="mt-3 max-w-40 font-serif text-xl leading-snug text-[#29352c]">
              A little more clarity, every day.
            </p>
          </div>

          {/* <p className="mt-5 text-[9px] font-semibold tracking-[0.13em] text-[#a1aaa2]">
            SPENDWISE AI · PERSONAL FINANCE
          </p> */}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

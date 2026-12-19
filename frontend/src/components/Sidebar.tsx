import { NavLink, Link } from "react-router";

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

function Sidebar() {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[#e8ece6] bg-[#fbfcf9] px-4 py-4 sm:px-5 sm:py-5 lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:border-r lg:border-b-0 lg:px-5 lg:py-8">
      {/* Brand */}
      <Link to="/dashboard" className="flex w-fit items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl rounded-bl-sm bg-[#294b3a] font-serif text-2xl italic text-white">
          s
        </span>

        <span className="text-xl font-bold tracking-tight text-[#202c25]">
          spendwise
          <span className="ml-1 text-sm font-bold text-[#e58a63]">AI</span>
        </span>
      </Link>

      {/* Navigation */}
      <nav className="mt-5 lg:mt-8" aria-label="Main navigation">
        <p className="mb-3 hidden pl-3 text-[10px] font-bold tracking-[0.18em] text-[#929b92] lg:block">
          WORKSPACE
        </p>

        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-1 lg:gap-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  `relative flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-[10px] font-medium transition-all duration-200 hover:bg-[#f0f3ee] hover:text-[#294b3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e58a63] sm:min-h-[68px] sm:text-xs lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:py-3 lg:text-sm ${
                    isActive ?
                      "bg-[#eaf0e9] font-semibold text-[#294b3a] before:absolute before:bottom-1 before:left-1/4 before:right-1/4 before:h-[3px] before:rounded-full before:bg-[#e58a63] lg:before:top-3 lg:before:bottom-3 lg:before:left-0 lg:before:right-auto lg:before:h-auto lg:before:w-[3px]"
                    : "text-[#778078]"
                  }`
                }
              >
                <span className="shrink-0">
                  <Icon name={item.icon} />
                </span>

                <span className="text-center lg:text-left">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Section */}
      <div className="mt-auto hidden lg:block">
        <div className="rounded-2xl border border-[#e9e6dc] bg-[#f1f0e9] p-5">
          <p className="text-[10px] font-bold tracking-[0.15em] text-[#8b8a7e]">
            YOUR FINANCES
          </p>

          <p className="mt-3 max-w-40 font-serif text-xl leading-snug text-[#29352c]">
            A little more clarity, every day.
          </p>
        </div>

        <p className="mt-5 text-[9px] font-semibold tracking-[0.13em] text-[#a1aaa2]">
          SPENDWISE AI · PERSONAL FINANCE
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;

import { Link, NavLink } from "react-router-dom";
import { Earth, FlaskConical } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import logo42 from "@/assets/42_Logo.svg";

const NAV_ITEMS = [
  { to: "/hub", label: "Edge Case Hub", short: "Hub", icon: FlaskConical },
  { to: "/world", label: "World", short: "World", icon: Earth },
];

export default function Header() {
  return (
    <TooltipProvider>
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4 px-4 sm:px-6 h-14">
          <Link to="/" className="flex items-center gap-3 group min-w-0 rounded-md">
            <img
              src={logo42}
              alt="42"
              className="w-7 h-7 object-contain opacity-90 transition-opacity duration-150 group-hover:opacity-100"
            />
            <span className="h-5 w-px bg-border" aria-hidden />
            <span className="flex items-baseline gap-2 truncate">
              <span className="text-[15px] font-semibold tracking-tight text-foreground">Codexion</span>
              <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.14em] text-subtle-foreground">
                Visualizer
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-1" aria-label="Main">
            {NAV_ITEMS.map(({ to, label, short, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                    isActive
                      ? "text-foreground bg-white/[0.06] after:absolute after:inset-x-3 after:-bottom-[11px] after:h-px after:bg-signal"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{short}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
    </TooltipProvider>
  );
}

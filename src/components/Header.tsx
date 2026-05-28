import { Link } from "@tanstack/react-router";
import { Calculator, ScrollText, Info, CalendarClock, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Proporcional", icon: Calculator },
  { to: "/vencimento", label: "Vencimento", icon: CalendarClock },
  { to: "/multa", label: "Multa", icon: ScrollText },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/sobre", label: "Fórmulas", icon: Info },
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-primary-foreground"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
          >
            <Calculator className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">Telecom Calc</div>
            <div className="text-[11px] text-muted-foreground">Atendimento • Provedor</div>
          </div>
        </Link>
        <nav className="flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              activeProps={{
                className: "bg-accent text-foreground",
              }}
              inactiveProps={{ className: "text-muted-foreground hover:text-foreground" }}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent/60 sm:text-sm",
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

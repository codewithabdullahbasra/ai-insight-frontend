import { Link, NavLink, useNavigate } from "react-router-dom";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/button";
import { LineChart, LogOut } from "lucide-react";

export const Navbar = () => {
  const { currentUser, logout } = useStore();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <LineChart className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight">InvestLens</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavItem to="/">Home</NavItem>
          <NavItem to="/browse">Browse</NavItem>
          <NavItem to="/compare">Compare</NavItem>
          {currentUser?.role === "investor" && <NavItem to="/my-reviews">My Reviews</NavItem>}
          {currentUser?.role === "admin" && <NavItem to="/admin">Admin</NavItem>}
        </nav>

        <div className="flex items-center gap-2">
          {currentUser ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {currentUser.name}{" "}
                <span className="rounded-md bg-secondary px-1.5 py-0.5 text-xs font-medium capitalize text-secondary-foreground">
                  {currentUser.role}
                </span>
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>
                Sign in
              </Button>
              <Button size="sm" onClick={() => navigate("/auth?mode=signup")}>
                Get started
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

const NavItem = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <NavLink
    to={to}
    end
    className={({ isActive }) =>
      `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
      }`
    }
  >
    {children}
  </NavLink>
);

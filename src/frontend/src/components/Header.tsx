import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@tanstack/react-router";
import {
  LayoutGrid,
  LogOut,
  Plus,
  Scissors,
  ShoppingBag,
  User,
} from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Header() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <header className="border-b border-border sticky top-0 z-50 bg-background/90 backdrop-blur-sm">
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link
          to="/"
          data-ocid="nav.link"
          className="flex items-center gap-2 group"
        >
          <div className="w-8 h-8 rounded bg-primary/20 border border-primary/30 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
            <Scissors className="w-4 h-4 text-primary" />
          </div>
          <span className="font-display text-xl tracking-tight">
            <span className="text-foreground">modo</span>
            <span className="text-primary italic">studio</span>
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            data-ocid="nav.home.link"
            className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
          >
            Galería
          </Link>
          <Link
            to="/marketplace"
            data-ocid="nav.marketplace.link"
            className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted flex items-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Mercado
          </Link>
          {isLoggedIn && (
            <Link
              to="/my-designs"
              data-ocid="nav.my_designs.link"
              className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
            >
              Mis Diseños
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <>
              <Link to="/build">
                <Button
                  size="sm"
                  data-ocid="nav.create.primary_button"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-body font-medium"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Crear
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    data-ocid="nav.user.dropdown_menu"
                    className="rounded-full w-9 h-9 border border-border hover:border-primary/50 transition-colors"
                  >
                    <User className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link
                      to="/my-designs"
                      data-ocid="nav.dropdown.my_designs.link"
                    >
                      <LayoutGrid className="w-4 h-4 mr-2" />
                      Mis Diseños
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    data-ocid="nav.logout.button"
                    onClick={() => clear()}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button
              size="sm"
              data-ocid="nav.login.primary_button"
              onClick={() => login()}
              disabled={isLoggingIn}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-body font-medium"
            >
              {isLoggingIn ? "Entrando..." : "Iniciar sesión"}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

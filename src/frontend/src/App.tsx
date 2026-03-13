import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import Header from "./components/Header";
import DesignBuilderPage from "./pages/DesignBuilderPage";
import DesignDetailPage from "./pages/DesignDetailPage";
import HomePage from "./pages/HomePage";
import MarketplacePage from "./pages/MarketplacePage";
import MyDesignsPage from "./pages/MyDesignsPage";
import PurchaseSuccessPage from "./pages/PurchaseSuccessPage";

function RootLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-border py-6 mt-12">
        <div className="container text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Built with ♥ using caffeine.ai
          </a>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}

const rootRoute = createRootRoute({ component: RootLayout });

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const builderRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/build",
  component: DesignBuilderPage,
});

const editRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/build/$designId",
  component: DesignBuilderPage,
});

const myDesignsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/my-designs",
  component: MyDesignsPage,
});

const designDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/design/$designId",
  component: DesignDetailPage,
});

const marketplaceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/marketplace",
  component: MarketplacePage,
});

const purchaseSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/purchase-success",
  component: PurchaseSuccessPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  builderRoute,
  editRoute,
  myDesignsRoute,
  designDetailRoute,
  marketplaceRoute,
  purchaseSuccessRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}

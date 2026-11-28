import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { useCatalog } from "../../hooks/use-catalog.ts";
import { CartDrawer } from "../cart/cart-drawer.tsx";
import { Button } from "../ui/button.tsx";
import { PageState } from "../ui/page-state.tsx";
import { AnnouncementBar } from "./announcement-bar.tsx";
import { SiteFooter } from "./site-footer.tsx";
import { SiteHeader } from "./site-header.tsx";

export function StoreLayout() {
  const { catalog, isLoading, error } = useCatalog();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <>
      <AnnouncementBar messages={catalog?.settings.announcements ?? []} />
      <SiteHeader categories={catalog?.categories ?? []} offers={catalog?.offers ?? []} />
      <main>
        {catalog ? (
          <Outlet />
        ) : isLoading ? (
          <PageState loading title="Pulling up your socks…" />
        ) : (
          <PageState
            title="The sock drawer is stuck"
            message={
              error instanceof Error
                ? error.message
                : "We couldn't load the store. Please try again."
            }
            action={<Button onClick={() => window.location.reload()}>Try again</Button>}
          />
        )}
      </main>
      {catalog && <SiteFooter settings={catalog.settings} categories={catalog.categories} />}
      <CartDrawer />
    </>
  );
}

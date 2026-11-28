import { useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useLocation } from "react-router";
import type { MemberRole } from "@abnv/shared";
import { Icon, type IconName } from "@abnv/ui";
import { useSession } from "../../state/use-session.ts";
import { Button } from "../ui/button.tsx";
import styles from "./admin-layout.module.css";

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  roles?: MemberRole[];
}

const NAV: NavItem[] = [
  { to: "/", label: "Dashboard", icon: "home" },
  { to: "/orders", label: "Orders", icon: "bag" },
  { to: "/products", label: "Products", icon: "box", roles: ["OWNER", "ADMIN"] },
  { to: "/categories", label: "Categories", icon: "grid", roles: ["OWNER", "ADMIN"] },
  { to: "/offers", label: "Offers & coupons", icon: "percent", roles: ["OWNER", "ADMIN"] },
  { to: "/team", label: "Team", icon: "users" },
  { to: "/settings", label: "Store settings", icon: "settings", roles: ["OWNER", "ADMIN"] },
];

const STORE_URL = import.meta.env.VITE_STORE_URL || "http://localhost:5173";

export function AdminLayout() {
  const { user, membership, isLoading, can, signOut } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);

  if (isLoading) return <div className={styles.loading}>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!membership) {
    return (
      <div className={styles.noAccess}>
        <h1>No store access yet</h1>
        <p>
          You're logged in as <strong>{user.email}</strong>, but this account isn't part of the
          store team. Ask the owner to send you an invite.
        </p>
        <Button onClick={signOut}>Log out</Button>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <aside className={menuOpen ? styles.sidebarOpen : styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.logo}>abnv</span>
          <span className={styles.tag}>admin</span>
        </div>
        <nav className={styles.nav}>
          {NAV.filter((item) => !item.roles || can(item.roles)).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => (isActive ? styles.linkActive : styles.link)}
            >
              <Icon name={item.icon} size={19} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.footer}>
          <a href={STORE_URL} target="_blank" rel="noreferrer" className={styles.link}>
            <Icon name="external" size={19} /> View store
          </a>
          <div className={styles.user}>
            <div>
              <strong>{user.name || user.email.split("@")[0]}</strong>
              <small>
                {membership.role.toLowerCase()} · {membership.companyName}
              </small>
            </div>
            <button onClick={signOut} aria-label="Log out" className={styles.logout}>
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button
            className={styles.burger}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Menu"
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
          <span className={styles.logo}>abnv</span>
        </header>
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

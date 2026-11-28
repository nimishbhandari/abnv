import { Navigate, useNavigate, useSearchParams } from "react-router";
import { LoginPanel } from "@abnv/ui";
import { SockArt } from "@abnv/ui";
import { api } from "../api/client.ts";
import { useAuthConfig } from "../hooks/use-auth-config.ts";
import { useAuth } from "../state/use-auth.ts";
import styles from "./login-page.module.css";

const ART = {
  base: "#4d7cfe",
  accent: "#ffd23f",
  cuff: "#141414",
  heelToe: "#ffd23f",
  pattern: "STARS",
} as const;

export function LoginPage() {
  const { user, signIn } = useAuth();
  const googleClientId = useAuthConfig();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") ?? "/account";

  if (user) return <Navigate to={next} replace />;

  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <div className={styles.side}>
          <div className={styles.sock}>
            <SockArt art={ART} length="CREW" />
          </div>
          <h1>Welcome to the sock club</h1>
          <p>Track orders, save your address and get members-only drops.</p>
        </div>
        <div className={styles.form}>
          <h2>Log in or sign up</h2>
          <p className={styles.hint}>
            New here? Use an email code — we'll create your account automatically.
          </p>
          <LoginPanel
            api={api}
            googleClientId={googleClientId}
            onAuthenticated={(response) => {
              signIn(response);
              void navigate(next, { replace: true });
            }}
          />
        </div>
      </section>
    </div>
  );
}

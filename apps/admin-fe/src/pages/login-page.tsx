import { useQuery } from "@tanstack/react-query";
import { Navigate, useNavigate } from "react-router";
import { LoginPanel } from "@abnv/ui";
import { api } from "../api/client.ts";
import { useSession } from "../state/use-session.ts";
import styles from "./login-page.module.css";

/** Team login. No sign-up here: new team members join through an invite link. */
export function LoginPage() {
  const { user, signIn } = useSession();
  const navigate = useNavigate();
  const config = useQuery({
    queryKey: ["auth-config"],
    queryFn: () => api.get<{ googleClientId: string | null }>("/auth/config"),
    staleTime: Infinity,
  });

  if (user) return <Navigate to="/" replace />;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.head}>
          <span className={styles.logo}>abnv</span>
          <h1>Admin login</h1>
          <p>Manage orders, products and offers.</p>
        </div>
        <LoginPanel
          api={api}
          allowRegister={false}
          googleClientId={config.data?.googleClientId ?? null}
          onAuthenticated={(response) => {
            signIn(response);
            void navigate("/", { replace: true });
          }}
        />
      </div>
    </div>
  );
}

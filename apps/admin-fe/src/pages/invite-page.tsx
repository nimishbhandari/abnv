import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { ApiError, type AuthResponse, type MemberRole } from "@abnv/shared";
import { LoginPanel } from "@abnv/ui";
import { api } from "../api/client.ts";
import { Button } from "../components/ui/button.tsx";
import { useSession } from "../state/use-session.ts";
import form from "../components/ui/form.module.css";
import styles from "./login-page.module.css";

interface InvitePreview {
  email: string;
  role: MemberRole;
  companyName: string;
}

/** Accept a team invite: log in (or get an OTP) as the invited email, then join. */
export function InvitePage() {
  const { token = "" } = useParams();
  const { user, signIn, signOut } = useSession();
  const navigate = useNavigate();
  const preview = useQuery({
    queryKey: ["invite", token],
    queryFn: () => api.get<InvitePreview>(`/auth/invites/${token}`),
    retry: false,
  });
  const config = useQuery({
    queryKey: ["auth-config"],
    queryFn: () => api.get<{ googleClientId: string | null }>("/auth/config"),
  });
  const accept = useMutation({
    mutationFn: () => api.post<AuthResponse>("/auth/invites/accept", { token }),
    onSuccess: (response) => {
      signIn(response);
      void navigate("/", { replace: true });
    },
  });

  const invite = preview.data;
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.head}>
          <span className={styles.logo}>abnv</span>
          <h1>Join the team</h1>
          {invite && (
            <p>
              You're invited to <strong>{invite.companyName}</strong> as{" "}
              <strong>{invite.role.toLowerCase()}</strong>.
            </p>
          )}
        </div>

        {preview.error && (
          <p className={form.error}>
            {preview.error instanceof ApiError ? preview.error.message : "Invite not found."}
          </p>
        )}
        {accept.error && (
          <p className={form.error}>
            {accept.error instanceof ApiError ? accept.error.message : "Could not accept."}
          </p>
        )}

        {invite && !user && (
          <LoginPanel
            api={api}
            googleClientId={config.data?.googleClientId ?? null}
            lockedEmail={invite.email}
            onAuthenticated={signIn}
          />
        )}
        {invite && user && (
          <div
            className={form.actions}
            style={{ justifyContent: "stretch", flexDirection: "column" }}
          >
            <p>
              Logged in as <strong>{user.email}</strong>.
            </p>
            <Button onClick={() => accept.mutate()} disabled={accept.isPending}>
              {accept.isPending ? "Joining…" : "Accept invite"}
            </Button>
            {user.email !== invite.email && (
              <Button variant="ghost" onClick={signOut}>
                Use {invite.email} instead
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

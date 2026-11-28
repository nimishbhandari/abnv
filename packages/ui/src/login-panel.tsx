import { useState, type FormEvent } from "react";
import { ApiError, type ApiClient, type AuthResponse } from "@abnv/shared";
import { GoogleButton } from "./google-button.tsx";
import styles from "./login-panel.module.css";

type Mode = "otp" | "password" | "register";

export interface LoginPanelProps {
  api: ApiClient;
  googleClientId: string | null;
  onAuthenticated: (response: AuthResponse) => void;
  allowRegister?: boolean;
  /** Pre-fills and locks the email, e.g. when accepting a team invite. */
  lockedEmail?: string;
}

const MODE_LABELS: Record<Mode, string> = {
  otp: "Email code",
  password: "Password",
  register: "Sign up",
};

/** Three ways in: a one-time email code, email + password, or Google. Shared by both apps. */
export function LoginPanel({
  api,
  googleClientId,
  onAuthenticated,
  allowRegister = true,
  lockedEmail,
}: LoginPanelProps) {
  const [mode, setMode] = useState<Mode>("otp");
  const [email, setEmail] = useState(lockedEmail ?? "");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const modes: Mode[] = allowRegister ? ["otp", "password", "register"] : ["otp", "password"];

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      if (mode === "otp" && !codeSent) {
        await api.post("/auth/otp/request", { email });
        setCodeSent(true);
      } else if (mode === "otp") {
        onAuthenticated(await api.post<AuthResponse>("/auth/otp/verify", { email, code }));
      } else if (mode === "password") {
        onAuthenticated(await api.post<AuthResponse>("/auth/login", { email, password }));
      } else {
        onAuthenticated(await api.post<AuthResponse>("/auth/register", { name, email, password }));
      }
    });
  }

  function google(credential: string) {
    void run(async () =>
      onAuthenticated(await api.post<AuthResponse>("/auth/google", { credential })),
    );
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setCodeSent(false);
    setCode("");
  }

  const submitLabel =
    mode === "otp"
      ? codeSent
        ? "Verify & continue"
        : "Send me a code"
      : mode === "password"
        ? "Log in"
        : "Create account";

  return (
    <div className={styles.panel}>
      <div className={styles.tabs} role="tablist">
        {modes.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={mode === item}
            className={mode === item ? styles.tabActive : styles.tab}
            onClick={() => switchMode(item)}
          >
            {MODE_LABELS[item]}
          </button>
        ))}
      </div>

      <form className={styles.form} onSubmit={submit}>
        {mode === "register" && (
          <label className={styles.field}>
            <span>Your name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
            />
          </label>
        )}
        <label className={styles.field}>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            readOnly={!!lockedEmail || (mode === "otp" && codeSent)}
            required
          />
        </label>
        {mode !== "otp" && (
          <label className={styles.field}>
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              minLength={mode === "register" ? 8 : 1}
              required
            />
          </label>
        )}
        {mode === "otp" && codeSent && (
          <label className={styles.field}>
            <span>6-digit code sent to your email</span>
            <input
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              autoComplete="one-time-code"
              autoFocus
              required
            />
          </label>
        )}

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={styles.submit} disabled={busy}>
          {busy ? "Please wait…" : submitLabel}
        </button>
        {mode === "otp" && codeSent && (
          <button type="button" className={styles.link} onClick={() => switchMode("otp")}>
            Use a different email
          </button>
        )}
      </form>

      {googleClientId && (
        <>
          <div className={styles.divider}>
            <span>or</span>
          </div>
          <GoogleButton clientId={googleClientId} onCredential={google} />
        </>
      )}
    </div>
  );
}

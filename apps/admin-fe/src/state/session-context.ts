import { createContext } from "react";
import type { AuthResponse, Membership, MemberRole, User } from "@abnv/shared";

export interface SessionState {
  user: User | null;
  /** Membership in the store this admin manages (first one today; a switcher later). */
  membership: Membership | null;
  isLoading: boolean;
  can: (roles: MemberRole[]) => boolean;
  signIn: (response: AuthResponse) => void;
  signOut: () => void;
}

export const SessionContext = createContext<SessionState | null>(null);

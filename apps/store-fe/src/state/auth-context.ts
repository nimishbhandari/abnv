import { createContext } from "react";
import type { AuthResponse, User } from "@abnv/shared";

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  signIn: (response: AuthResponse) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);

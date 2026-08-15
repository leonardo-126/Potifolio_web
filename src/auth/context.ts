import { createContext, useContext } from "react";
import type { LoginInput, User } from "../types.ts";

export type AuthValue = {
  user: User | null;
  /** Enquanto true, ainda não sabemos se o token guardado vale. */
  checking: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth precisa estar dentro de <AuthProvider>.");
  }

  return value;
}

import { createContext, useContext } from "react";
import type {
  AuthPort,
  Credentials,
  SessionSnapshot,
  SessionState,
} from "./contracts";

export interface AuthContextValue {
  port: AuthPort;
  session: SessionState;
  logoutPending: boolean;
  refresh(): Promise<SessionSnapshot | null>;
  login(input: Credentials): Promise<SessionSnapshot>;
  logout(): Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useVolunteerSession(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value)
    throw new Error("Cần đặt VolunteerSessionProvider ở composition root.");
  return value;
}

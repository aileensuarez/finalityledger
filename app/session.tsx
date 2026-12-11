// Plug login in here: get the user from your auth feature's backend entry (guarded by isEnabled), redirect
// signed-out visitors, and return { user, footer }.
import type { ReactNode } from "react";

type Session = {
  user: { name: string; role: string } | null;
  footer?: ReactNode;
};

// Who is using the app area. Without login there is no user.
export async function appSession(): Promise<Session> {
  return { user: null };
}

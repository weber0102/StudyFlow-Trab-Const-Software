import { createContext, useContext, useState } from "react";
import { readSession } from "../services/auth.js";

const SessionContext = createContext(null);
export function SessionProvider({ children }) {
  const [session, setSession] = useState(readSession);
  return (
    <SessionContext.Provider value={{ session, setSession }}>
      {children}
    </SessionContext.Provider>
  );
}
export const useSession = () => useContext(SessionContext);

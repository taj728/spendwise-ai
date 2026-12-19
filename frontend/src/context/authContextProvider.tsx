import { useState, type ReactNode } from "react";
import AuthContext from "./authContext";
import type { UserI } from "../types/auth";
import { useEffect } from "react";
import apiRequest from "../services/api";

function AuthContextProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserI | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  async function getMe(): Promise<void> {
    try {
      setLoading(true);
      const data = (await apiRequest("/auth/getme")) as {
        message: string;
        user: UserI;
      };
      setUser(data.user);
      console.log(data.user);
    } catch (err) {
      if (err instanceof Error) {
        throw err;
      } else {
        console.log("Something Went Wrong");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getMe().catch((err) => {
      console.log(err.message);
    });
  }, []);
  return (
    <div>
      <AuthContext.Provider
        value={{ user, setUser, loading, setLoading, getMe }}
      >
        {children}
      </AuthContext.Provider>
    </div>
  );
}

export default AuthContextProvider;

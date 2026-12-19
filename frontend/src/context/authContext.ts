import { createContext, type Dispatch, type SetStateAction } from "react";
import type { UserI } from "../types/auth";
interface AuthContextI {
  user: UserI | null;
  setUser: Dispatch<SetStateAction<UserI | null>>;
  loading: boolean;
  setLoading: Dispatch<SetStateAction<boolean>>;
  getMe: () => Promise<void>;
}
const AuthContext = createContext<AuthContextI | null>(null);

export default AuthContext;

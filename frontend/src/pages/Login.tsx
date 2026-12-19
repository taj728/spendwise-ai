import { useState, useContext } from "react";
import AuthContext from "../context/authContext.ts";
import apiRequest from "../services/api.ts";

function Login() {
  const contextData = useContext(AuthContext);

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [message, setMessage] = useState<string | null>(null);
  const [LoginLoading, setLoginLoading] = useState<boolean>(false);

  // Check whether the component is inside AuthContextProvider.
  if (!contextData) {
    throw new Error("AuthContext is not available");
  }

  const { getMe } = contextData;

  async function UserLogin(): Promise<void> {
    try {
      setLoginLoading(true);
      setMessage(null);

      const response = (await apiRequest("/auth/login", "POST", {
        email,
        password,
      })) as {
        message: string;
      };

      if (typeof response.message === "string") {
        setMessage(response.message);
      }

      // Fetch the logged-in user's details and update AuthContext.
      await getMe();

      // Redirect user (we will do later)
    } catch (err) {
      if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("Something went wrong");
      }
    } finally {
      setLoginLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        {/* Logo and heading */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">S</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">Welcome Back</h1>

          <p className="text-slate-500 mt-2 text-sm">
            Sign in to manage your finances with SpendWise AI
          </p>
        </div>

        {/* Login form */}
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            UserLogin();
          }}
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {message && (
            <p className="text-sm text-center text-red-600">{message}</p>
          )}

          <button
            type="submit"
            disabled={LoginLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition duration-200"
          >
            {LoginLoading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Register link */}
        <p className="text-center text-sm text-slate-500 mt-6">
          Don't have an account?
          <a
            href="/register"
            className="text-indigo-600 font-semibold hover:underline ml-1"
          >
            Create Account
          </a>
        </p>
      </div>
    </div>
  );
}

export default Login;

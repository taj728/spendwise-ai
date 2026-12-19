import { useState, useContext } from "react";
import AuthContext from "../context/authContext.ts";
import apiRequest from "../services/api.ts";

function Login() {
  const contextData = useContext(AuthContext);

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [message, setMessage] = useState<string | null>(null);
  const [LoginLoading, setLoginLoading] = useState<boolean>(false);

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

      await getMe();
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
    <div className="flex min-h-dvh w-full items-center justify-center bg-slate-50 px-4 py-6 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-lg sm:p-8">
        {/* Logo and heading */}
        <div className="mb-7 text-center sm:mb-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 sm:h-14 sm:w-14">
            <span className="text-2xl font-bold text-white">S</span>
          </div>

          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Sign in to manage your finances with SpendWise AI
          </p>
        </div>

        {/* Login form */}
        <form
          className="space-y-4 sm:space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            UserLogin();
          }}
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email Address
            </label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 sm:px-4 sm:text-base"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 sm:px-4 sm:text-base"
            />
          </div>

          {message && (
            <p className="break-words text-center text-sm text-red-600">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={LoginLoading}
            className="w-full rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white transition duration-200 hover:bg-indigo-700 disabled:opacity-50 sm:text-base"
          >
            {LoginLoading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Register link */}
        <p className="mt-6 text-center text-sm leading-relaxed text-slate-500">
          Don't have an account?
          <a
            href="/register"
            className="ml-1 font-semibold text-indigo-600 hover:underline"
          >
            Create Account
          </a>
        </p>
      </div>
    </div>
  );
}

export default Login;

import { useContext, useState } from "react";
import apiRequest from "../services/api";
import { useNavigate } from "react-router";
import AuthContext from "../context/authContext";

function Register() {
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [message, setMessage] = useState<string | null>(null);
  const [registerLoading, setRegisterLoading] = useState<boolean>(false);

  const navigate = useNavigate();
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("Context not found");
  }

  const { getMe } = context;

  async function UserRegister(): Promise<void> {
    try {
      setRegisterLoading(true);
      setMessage(null);

      const data = await apiRequest("/auth/register", "POST", {
        name,
        email,
        password,
      });

      setMessage(data.message);
      await getMe();
      navigate("/dashboard");
    } catch (err) {
      if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("Something Went Wrong");
      }
    } finally {
      setRegisterLoading(false);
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
            Create Account
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Start managing your finances with SpendWise AI
          </p>
        </div>

        {/* Register form */}
        <form
          className="space-y-4 sm:space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            UserRegister();
          }}
        >
          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 sm:px-4 sm:text-base"
            />
          </div>

          {/* Email */}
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

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Create a password"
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
            disabled={registerLoading}
            className="w-full rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white transition duration-200 hover:bg-indigo-700 disabled:opacity-50 sm:text-base"
          >
            {registerLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;

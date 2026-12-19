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
      // Navigate User to dashboard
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
    <div className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-8">
        {/* Logo and heading */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">S</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>

          <p className="text-slate-500 mt-2 text-sm">
            Start managing your finances with SpendWise AI
          </p>
        </div>

        {/* Register form */}
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            UserRegister();
          }}
        >
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* Email */}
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

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="Create a password"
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
            disabled={registerLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition duration-200"
          >
            {registerLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;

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
    // FIX: removed `lg:h-dvh lg:overflow-y-hidden` so content is never clipped; padding reduced so it fits on short screens
    <div className="flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[#f3f8f5] px-4 py-6 sm:px-6 lg:px-8 lg:py-4">
      {/* Background */}
      <div className="pointer-events-none fixed -right-32 -top-32 h-80 w-80 rounded-full bg-[#dcefe5]/70 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-32 -left-32 h-80 w-80 rounded-full bg-[#cce5d7]/60 blur-3xl" />

      {/* Main Layout */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[1fr_420px] lg:gap-10 xl:grid-cols-[1fr_440px] xl:gap-16">
        {/* LEFT SIDE */}
        <section className="hidden min-w-0 flex-col justify-center lg:flex">
          {/* Brand */}
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#294b3a] shadow-md shadow-[#294b3a]/20">
              <span className="text-2xl font-bold text-white">S</span>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#20372a]">
                SpendWise <span className="text-[#4d9369]">AI</span>
              </h1>

              <p className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#89978d]">
                TRACK • PLAN • GROW
              </p>
            </div>
          </div>

          {/* Hero Text */}
          <div className="max-w-lg">
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-[#20372a] xl:text-5xl">
              Take Control
              <br />
              of Your <span className="text-[#4d9369]">Finances</span>
            </h2>

            <p className="mt-4 max-w-md text-sm leading-6 text-[#78867d] xl:text-base">
              Track your expenses, plan your goals, and build a better financial
              future.
            </p>
          </div>

          {/* Features */}
          <div className="mt-7 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dfede5] text-lg">
                📊
              </div>

              <div>
                <p className="text-sm font-semibold text-[#304638]">
                  Track Expenses
                </p>
                <p className="text-xs text-[#89978d]">Effortlessly</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dfede5] text-lg">
                🎯
              </div>

              <div>
                <p className="text-sm font-semibold text-[#304638]">
                  Set & Achieve
                </p>
                <p className="text-xs text-[#89978d]">Your Goals</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dfede5] text-lg">
                🛡️
              </div>

              <div>
                <p className="text-sm font-semibold text-[#304638]">
                  Secure & Private
                </p>
                <p className="text-xs text-[#89978d]">
                  Your data stays protected
                </p>
              </div>
            </div>
          </div>

          {/* Small Finance Illustration */}
          {/* FIX: hidden on short windows (<= 720px tall) so the left side fits without clipping */}
          <div className="relative mt-6 flex h-32 max-w-sm items-end justify-center overflow-hidden rounded-2xl bg-[#e6f1e9]/70 px-8 [@media(max-height:720px)]:hidden">
            <div className="absolute bottom-0 left-8 h-16 w-16 rounded-full bg-[#d0e6d8]/80" />

            <div className="relative z-10 mb-3 flex items-end gap-3">
              <div className="flex h-14 w-24 flex-col justify-center gap-2 rounded-xl bg-[#315d43] p-3 shadow-lg">
                <div className="h-1.5 w-8 rounded-full bg-[#a3c7ad]" />
                <div className="h-1.5 w-full rounded-full bg-[#a3c7ad]" />
                <div className="h-1.5 w-3/4 rounded-full bg-[#a3c7ad]" />
              </div>

              <div className="flex items-end gap-2">
                <div className="h-10 w-5 rounded-t-md bg-[#a6ceb4]" />
                <div className="h-16 w-5 rounded-t-md bg-[#7db591]" />
                <div className="h-24 w-5 rounded-t-md bg-[#579b73]" />
              </div>

              <div className="mb-0 flex flex-col gap-0.5">
                <div className="h-5 w-12 rounded-full border-2 border-[#d69b34] bg-[#f5c568]" />
                <div className="h-5 w-12 rounded-full border-2 border-[#d69b34] bg-[#e9ae43]" />
              </div>
            </div>

            <div className="absolute right-8 top-5 text-3xl font-bold text-[#579b73]/40">
              ↗
            </div>
          </div>
        </section>

        {/* RIGHT SIDE - LOGIN */}
        <section className="flex min-w-0 w-full items-center justify-center">
          <div className="w-full max-w-[440px] rounded-3xl border border-white bg-white p-6 shadow-[0_15px_50px_rgba(35,75,53,0.10)] sm:p-8 [@media(max-height:700px)]:!p-5">
            {/* Brand */}
            <div className="mb-6 text-center lg:[@media(max-height:700px)]:hidden">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#294b3a] shadow-md shadow-[#294b3a]/20">
                <span className="text-2xl font-bold text-white">S</span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-[#20372a]">
                SpendWise <span className="text-[#4d9369]">AI</span>
              </h1>

              <p className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-[#94a398]">
                TRACK • PLAN • GROW
              </p>
            </div>

            {/* Heading */}
            <div className="mb-6 text-center [@media(max-height:700px)]:mb-4">
              <h2 className="text-2xl font-bold tracking-tight text-[#202c25]">
                Welcome Back
              </h2>

              <p className="mt-2 text-xs leading-5 text-[#89938b] sm:text-sm">
                Sign in to manage your finances with SpendWise AI
              </p>
            </div>

            {/* Login Form */}
            <form
              className="space-y-4 [@media(max-height:700px)]:space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                UserLogin();
              }}
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#37483c]">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full min-w-0 rounded-xl border border-[#e1e9e2] bg-[#fafcf9] px-4 py-3 text-sm text-[#29352c] outline-none transition-all placeholder:text-[#adb7ae] focus:border-[#4d9369] focus:bg-white focus:ring-4 focus:ring-[#4d9369]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#37483c]">
                  Password
                </label>

                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full min-w-0 rounded-xl border border-[#e1e9e2] bg-[#fafcf9] px-4 py-3 text-sm text-[#29352c] outline-none transition-all placeholder:text-[#adb7ae] focus:border-[#4d9369] focus:bg-white focus:ring-4 focus:ring-[#4d9369]/10"
                />
              </div>

              {message && (
                <p className="break-words rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-center text-sm text-red-600">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={LoginLoading}
                className="w-full rounded-xl bg-[#294b3a] py-3 text-sm font-semibold text-white shadow-md shadow-[#294b3a]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#203c2e] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {LoginLoading ? "Signing In..." : "Sign In"}
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-6 border-t border-[#edf1ed] pt-5 [@media(max-height:700px)]:mt-4 [@media(max-height:700px)]:pt-4">
              <p className="text-center text-xs text-[#89938b] sm:text-sm">
                Don't have an account?
                <a
                  href="/register"
                  className="ml-1.5 font-semibold text-[#294b3a] transition hover:text-[#4d9369] hover:underline"
                >
                  Create Account
                </a>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;

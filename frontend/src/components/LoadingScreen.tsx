function LoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#f3f8f5] px-4 py-6 sm:px-6"
    >
      {/* Keyframes (self-contained, no Tailwind config needed) */}
      <style>{`
        @keyframes sw-bar {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
        @keyframes sw-dot {
          0%, 80%, 100% { opacity: 0.2; }
          40% { opacity: 1; }
        }
        @keyframes sw-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .sw-bar { transform-origin: bottom; animation: sw-bar 1.2s ease-in-out infinite; }
        .sw-dot { animation: sw-dot 1.4s ease-in-out infinite; }
        .sw-float { animation: sw-float 3s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .sw-bar, .sw-dot, .sw-float { animation: none; }
        }
      `}</style>

      {/* Background glows */}
      <div className="pointer-events-none fixed -right-24 -top-24 h-56 w-56 rounded-full bg-[#dcefe5]/70 blur-3xl sm:-right-32 sm:-top-32 sm:h-80 sm:w-80 lg:h-96 lg:w-96" />
      <div className="pointer-events-none fixed -bottom-24 -left-24 h-56 w-56 rounded-full bg-[#cce5d7]/60 blur-3xl sm:-bottom-32 sm:-left-32 sm:h-80 sm:w-80 lg:h-96 lg:w-96" />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        {/* Logo with soft pulse ring */}
        <div className="sw-float relative">
          <div className="absolute inset-0 z-0 animate-ping rounded-2xl bg-[#294b3a]/20" />
          <div
            className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg shadow-[#294b3a]/25 sm:h-16 sm:w-16 lg:h-20 lg:w-20 lg:rounded-3xl"
            style={{ backgroundColor: "#294b3a" }}
          >
            <p
              className="text-2xl font-bold leading-none sm:text-3xl lg:text-4xl"
              style={{ color: "#ffffff" }}
            >
              S
            </p>
          </div>
        </div>

        {/* Brand */}
        <h1 className="mt-4 text-xl font-bold tracking-tight text-[#20372a] sm:mt-5 sm:text-2xl lg:text-3xl">
          SpendWise <span className="text-[#4d9369]">AI</span>
        </h1>

        {/* Animated chart bars (hidden on very short screens) */}
        <div
          className="mt-5 flex h-9 items-end gap-1.5 sm:mt-6 sm:h-12 sm:gap-2 lg:mt-8 lg:h-16 [@media(max-height:480px)]:hidden"
          aria-hidden="true"
        >
          <span
            className="sw-bar h-full w-2 rounded-t-md bg-[#a6ceb4] sm:w-2.5 lg:w-3"
            style={{ animationDelay: "0ms" }}
          />
          <span
            className="sw-bar h-full w-2 rounded-t-md bg-[#7db591] sm:w-2.5 lg:w-3"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="sw-bar h-full w-2 rounded-t-md bg-[#579b73] sm:w-2.5 lg:w-3"
            style={{ animationDelay: "300ms" }}
          />
          <span
            className="sw-bar h-full w-2 rounded-t-md bg-[#4d9369] sm:w-2.5 lg:w-3"
            style={{ animationDelay: "450ms" }}
          />
          <span
            className="sw-bar h-full w-2 rounded-t-md bg-[#315d43] sm:w-2.5 lg:w-3"
            style={{ animationDelay: "600ms" }}
          />
        </div>

        {/* Text */}
        <p className="mt-5 text-xs font-medium text-[#78867d] sm:mt-6 sm:text-sm lg:text-base [@media(max-height:480px)]:mt-3">
          Getting your finances ready
          <span className="sw-dot" style={{ animationDelay: "0ms" }}>
            .
          </span>
          <span className="sw-dot" style={{ animationDelay: "200ms" }}>
            .
          </span>
          <span className="sw-dot" style={{ animationDelay: "400ms" }}>
            .
          </span>
        </p>
      </div>
    </div>
  );
}

export default LoadingScreen;

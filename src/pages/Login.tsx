import PageBackground from "@/components/Codexion/PageBackground";
import logo42 from "../assets/42_Logo.svg";

export default function Login() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <PageBackground />

      <main className="relative z-10 flex min-h-screen w-full items-center justify-center px-4">
        <div className="panel w-full max-w-sm px-8 py-10 text-center">
          <img src={logo42} alt="42" className="mx-auto h-9 w-9" />
          <p className="eyebrow mt-8">Codexion Visualizer</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Sign in to continue</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Use your 42 account to share edge cases, vote and comment in the hub.
          </p>

          <button
            type="button"
            onClick={handleLogin}
            className="btn-signal mt-8 w-full gap-2.5 py-3"
          >
            Continue with
            <img src={logo42} alt="42" className="h-4 w-4 invert" />
          </button>

          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle-foreground">
            Secured by 42 OAuth
          </p>
        </div>
      </main>
    </div>
  );
}

import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { RotateCw, House } from "lucide-react";
import Header from "@/components/Codexion/Header";
import PageBackground from "@/components/Codexion/PageBackground";

function describe(error: unknown): { code: string; title: string; detail: string; hint?: string } {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return { code: "404", title: "Page not found", detail: "The page you are looking for doesn't exist or has been moved." };
    }
    return { code: String(error.status), title: error.statusText || "Request failed", detail: "The server answered with an error." };
  }

  const message = error instanceof Error ? error.message : String(error);

  if (/dynamically imported module|Importing a module script failed|Failed to fetch/i.test(message)) {
    return {
      code: "UPDATE",
      title: "A new version is available",
      detail: "The app was updated while this tab was open. Reload to get the latest version.",
    };
  }

  if (/auth\/invalid-api-key|Firebase/i.test(message)) {
    return {
      code: "CONFIG",
      title: "Service unavailable",
      detail: "This page needs the community backend, which isn't reachable right now. The visualizer still works.",
      hint: import.meta.env.DEV ? "Dev: copy .env.example to .env and fill the VITE_FIREBASE_* keys." : undefined,
    };
  }

  return {
    code: "ERROR",
    title: "Something went wrong",
    detail: "An unexpected error stopped this page from rendering.",
    hint: import.meta.env.DEV ? message : undefined,
  };
}

export default function RouteError() {
  const error = useRouteError();
  const { code, title, detail, hint } = describe(error);

  if (import.meta.env.DEV) console.error(error);

  return (
    <div className="flex min-h-screen flex-col">
      <PageBackground />
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 pt-20 pb-12">
        <div className="panel w-full max-w-md px-8 py-10 text-center" role="alert">
          <p className="font-mono text-5xl font-medium tracking-tighter text-foreground">{code}</p>
          <h1 className="mt-6 text-xl font-semibold tracking-tight text-foreground">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>
          {hint && (
            <pre className="mt-5 overflow-x-auto rounded-md border border-border bg-black/30 px-3 py-2 text-left font-mono text-xs text-subtle-foreground whitespace-pre-wrap">
              {hint}
            </pre>
          )}
          <div className="mt-8 flex justify-center gap-2">
            <button type="button" onClick={() => window.location.reload()} className="btn-quiet px-4">
              <RotateCw className="h-3.5 w-3.5" />
              Reload
            </button>
            <Link to="/" reloadDocument className="btn-signal px-4">
              <House className="h-3.5 w-3.5" />
              Back to visualizer
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

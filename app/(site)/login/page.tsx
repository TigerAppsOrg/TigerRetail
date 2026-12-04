import { Suspense } from "react";
import { safeNext } from "@/lib/cas";

const ERRORS: Record<string, string> = {
  missing_ticket: "Princeton didn't send a login ticket back. Try again.",
  INVALID_TICKET: "That login expired before we could check it. Try again.",
};

/* The logo and one Sign in button (it goes to Princeton's login). */
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="wf">
      <div className="wrap center-screen">
        <div style={{ display: "grid", placeItems: "center", gap: 24, width: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small fixed logo */}
          <img className="page-logo" src="/brand/depawp-logo.png" alt="dePAWp by tigerapps" width={927} height={199} />
          <Suspense fallback={null}>
            <LoginButton searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function LoginButton({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const q = await searchParams;
  const next = safeNext(typeof q.next === "string" ? q.next : null);
  const error = typeof q.error === "string" ? (ERRORS[q.error] ?? `Login failed (${q.error}). Try again.`) : null;
  return (
    <>
      {error && <div className="errbox">{error}</div>}
      {/* a plain link, not <Link>: the route handler redirects off-site to CAS */}
      <a className="btn btn-primary signin-btn" href={`/api/auth/login?next=${encodeURIComponent(next)}`}>
        Sign in
      </a>
    </>
  );
}

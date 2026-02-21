import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { CustomSignIn } from "./components/CustomSignIn";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { Dashboard } from "./components/Dashboard";

export default function App() {
  return (
    <div className="min-h-screen text-neutral-100">
      <header className="sticky top-0 z-50 border-b border-neutral-800/90 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-600 bg-neutral-900">
              <span className="meta text-xs font-semibold text-neutral-200">SI</span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-neutral-100">Schram Industries HQ</h1>
          </div>
          <Authenticated>
            <SignOutButton />
          </Authenticated>
        </div>
      </header>

      <main className="flex-1">
        <Content />
      </main>

      <Toaster theme="dark" />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-neutral-200"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <Authenticated>
        <Dashboard />
      </Authenticated>

      <Unauthenticated>
        <div className="mx-auto mt-20 max-w-md panel p-8">
          <div className="mb-8 text-center">
            <h2 className="mb-4 text-3xl font-semibold">Welcome to Schram Industries HQ</h2>
            <p className="text-neutral-400">Manage your companies, projects, and tasks in one command center.</p>
          </div>
          <CustomSignIn />
        </div>
      </Unauthenticated>
    </div>
  );
}

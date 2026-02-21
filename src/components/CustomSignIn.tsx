import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { toast } from "sonner";

export function CustomSignIn() {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signIn } = useAuthActions();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;

    setSubmitting(true);

    if (password !== "heythere") {
      toast.error("Invalid password. Please try again.");
      setSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.set("email", "schramindustries@gmail.com");
      formData.set("password", password);
      formData.set("flow", "signUp");

      await signIn("password", formData);
    } catch {
      try {
        const formData = new FormData();
        formData.set("email", "schramindustries@gmail.com");
        formData.set("password", password);
        formData.set("flow", "signIn");

        await signIn("password", formData);
      } catch {
        toast.error("Authentication failed. Please try again.");
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6 text-center">
        <h3 className="mb-2 text-lg font-semibold text-white">Welcome back, Jeff!</h3>
        <p className="text-sm text-neutral-400">Enter your password to access Schram Industries HQ</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-neutral-300">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="auth-input-field"
            placeholder="Enter your password"
            required
            autoFocus
          />
        </div>

        <button type="submit" disabled={submitting || !password.trim()} className="auth-button">
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="meta mt-4 text-center text-[11px] uppercase tracking-wide text-neutral-500">Hint: The password is "heythere"</div>
    </div>
  );
}

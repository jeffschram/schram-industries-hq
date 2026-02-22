"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";

import { ReactNode } from "react";

interface SignOutButtonProps {
  className?: string;
  children?: ReactNode;
}

export function SignOutButton({ className, children }: SignOutButtonProps) {
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <button className={className ?? "btn-ghost border border-neutral-700"} onClick={() => void signOut()}>
      {children ?? "Sign out"}
    </button>
  );
}

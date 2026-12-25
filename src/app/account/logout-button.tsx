"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

export function LogoutButton({ to = "/home", className, icon }: { to?: string; className?: string; icon?: React.ReactNode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await browserClient().auth.signOut();
        router.replace(to);
        router.refresh();
      }}
      className={className ?? "tap h-12 rounded-[14px] border border-line bg-surface text-sm font-semibold text-bad disabled:opacity-60"}
    >
      {icon}
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthModal, { getStoredPhone } from "@/components/AuthModal";
import PanelShell from "@/components/panel/PanelShell";
import { SellerProfileSection } from "@/components/seller/SellerProfileSection";
import { useSession } from "@/components/SessionProvider";

export default function PanelPage() {
  const router = useRouter();
  const { status, user, logout } = useSession();
  const [phone, setPhone] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // شماره محلی فقط برای scope داده‌های قدیمی پنل است، نه دلیل ورود.
  useEffect(() => {
    setPhone(getStoredPhone() ?? "");
  }, []);

  useEffect(() => {
    setAuthOpen(status === "unauthenticated");
  }, [status]);

  if (status === "initializing") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--paper)]">
        <div className="text-[var(--muted)] text-sm">در حال بررسی نشست...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[var(--paper)] px-4"
        dir="rtl"
      >
        <p className="text-[14px] text-[var(--muted)]">
          برای مشاهده پنل ابتدا وارد حساب خود شوید.
        </p>
        <AuthModal
          open={authOpen}
          onClose={() => router.replace("/")}
          redirectTo="/panel"
          onSuccess={() => setAuthOpen(false)}
        />
      </div>
    );
  }

  const identity = user.name ?? user.email;

  return (
    <div className="min-h-screen bg-[var(--paper)]">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3">
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[var(--text)] truncate">
              {identity}
            </p>
            {user.name && (
              <p className="text-[11px] text-[var(--muted)] truncate" dir="ltr">
                {user.email}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={loggingOut}
            onClick={async () => {
              setLoggingOut(true);
              await logout();
              setLoggingOut(false);
              router.replace("/");
            }}
            className="shrink-0 rounded-xl border border-[var(--line)] px-3 py-2 text-[12px] font-semibold text-[var(--muted)] hover:text-[var(--red-text)] transition-colors disabled:opacity-60"
          >
            {loggingOut ? "در حال خروج..." : "خروج از حساب"}
          </button>
        </div>
      </div>

      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 pt-4">
        {/* پروفایل فروشنده از سرور خوانده می‌شود؛ شناسه محلی پنل به آن داده نمی‌شود. */}
        <SellerProfileSection session={{ status }} />
      </div>

      <PanelShell phone={phone} />
    </div>
  );
}

"use client";

import { WifiSlashIcon } from "@phosphor-icons/react";
import { useSyncExternalStore } from "react";
import { useBahasa } from "@/src/lib/bahasa";

function langgan(saat: () => void) {
  window.addEventListener("online", saat);
  window.addEventListener("offline", saat);
  return () => {
    window.removeEventListener("online", saat);
    window.removeEventListener("offline", saat);
  };
}

// Gabungan status jaringan peramban dan kegagalan pembaruan berkala.
export function useTerputus(gagalAmbil: boolean) {
  const daring = useSyncExternalStore(langgan, () => navigator.onLine, () => true);
  return gagalAmbil || !daring;
}

export default function PitaTerputus({ terputus }: { terputus: boolean }) {
  const { t } = useBahasa();
  return (
    <div className="pitaTerputus" role="status">
      {terputus && (
        <p>
          <WifiSlashIcon size={18} weight="bold" aria-hidden />
          {t("Koneksi terputus. Mencoba lagi.", "Connection lost. Retrying.")}
        </p>
      )}
    </div>
  );
}

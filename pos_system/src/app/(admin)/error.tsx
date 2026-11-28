"use client";

import GalatMuat from "@/src/components/GalatMuat";

export default function Galat({ retry }: { retry: () => void }) {
  return (
    <div className="aplikasi">
      <GalatMuat ulang={retry} />
    </div>
  );
}

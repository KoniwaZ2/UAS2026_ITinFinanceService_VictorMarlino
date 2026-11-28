"use client";

import GalatMuat from "@/src/components/GalatMuat";

export default function Galat({ retry }: { retry: () => void }) {
  return <GalatMuat ulang={retry} />;
}

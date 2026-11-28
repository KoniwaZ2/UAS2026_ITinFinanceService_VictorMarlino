"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export default function GambarQr({ isi, label }: { isi: string; label: string }) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    if (!isi) return;
    let batal = false;
    // margin 4 modul adalah quiet zone baku.
    QRCode.toString(isi, { type: "svg", margin: 4, color: { dark: "#000000", light: "#ffffff" } }).then((hasil) => {
      if (!batal) setSvg(hasil);
    });
    return () => {
      batal = true;
    };
  }, [isi]);

  if (!svg) return <span className="gambarQr kerangka" aria-hidden />;
  return <div className="gambarQr" role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />;
}

import Image from "next/image";

export const GambarHeader = () => (
  <Image className="gambarHeader" src="/assets/brand/Header.png" alt="" width={1024} height={576} sizes="(min-width: 720px) 720px, 100vw" priority />
);

// Logo asli persegi berisi gambar dan nama; di ukuran kecil hanya gambarnya yang ditampilkan.
export const LogoResto = () => (
  <span className="logoResto">
    <Image src="/assets/brand/Logo.png" alt="" width={128} height={128} />
  </span>
);

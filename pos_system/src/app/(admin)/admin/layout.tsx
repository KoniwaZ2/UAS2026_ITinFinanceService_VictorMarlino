import { Suspense } from "react";
import KepalaStaf from "@/src/components/KepalaStaf";
import { wajibStaf } from "@/src/lib/auth";
import MenuAdmin from "./MenuAdmin";
import "./admin.css";

async function Kepala() {
  const staf = await wajibStaf("admin");
  return <KepalaStaf nama={staf.nama} />;
}

export default function TataAdmin({ children }: { children: React.ReactNode }) {
  return (
    <div className="aplikasi">
      <Suspense fallback={<KepalaStaf />}>
        <Kepala />
      </Suspense>
      <div className="admin">
        <h1>Admin</h1>
        <div className="tataAdmin">
          <MenuAdmin />
          <main id="isi">{children}</main>
        </div>
      </div>
    </div>
  );
}

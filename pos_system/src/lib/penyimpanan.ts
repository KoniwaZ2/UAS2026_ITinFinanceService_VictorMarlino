import "server-only";
import path from "node:path";

// Berkas yang dibuat aplikasi. Diabaikan Git; ikut dicadangkan bersama database.
export const folderData = path.join(process.cwd(), "data");
export const folderFoto = path.join(folderData, "foto");

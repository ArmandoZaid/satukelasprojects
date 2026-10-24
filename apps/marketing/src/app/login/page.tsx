import type { Metadata } from "next";
import { PublicHeader, Arrow } from "@/components/public-shell";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata: Metadata = { title: "Akses akun tim" };
export const dynamic = "error";

export default function TeamAccessPage() {
  return <>
    <PublicHeader compact />
    <main className="wrap login-main" id="konten" tabIndex={-1}>
      <h1>Akses akun tim belum tersedia.</h1>
      <p>Area ini khusus akun undangan dari admin. Minat menjadi mitra tidak otomatis membuat akun atau memberi akses ke data internal.</p>
      <p>Autentikasi belum diaktifkan pada tahap frontend publik ini. Jangan memasukkan kredensial apa pun.</p>
      <Button asChild variant="pink"><Link href="/">Kembali ke landing <Arrow /></Link></Button>
    </main>
  </>;
}

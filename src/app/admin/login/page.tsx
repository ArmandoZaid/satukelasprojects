import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { LockKeyhole } from 'lucide-react';
import { getAdminIdentity } from '@/lib/auth';
import { getSafeAdminRedirect } from '@/lib/auth-redirect';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { LoginForm } from './LoginForm';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = getSafeAdminRedirect(params.next);
  const identity = await getAdminIdentity();
  if (identity) redirect(next);

  return (
    <main className="min-h-screen bg-[#F8F6EF] p-4 text-black sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl border-2 border-black bg-white sm:min-h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,1fr)_28rem]">
        <section className="flex min-h-[24rem] flex-col justify-between overflow-hidden bg-[#FD5392] p-6 sm:p-10">
          <Link href="/" className="inline-flex min-h-11 w-fit items-center gap-3 rounded-[3px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-black">
            <div className="flex h-11 items-center justify-center rounded-[3px] border-2 border-black bg-white px-3 py-1 shadow-[2px_2px_0px_0px_#000]">
              <Image
                src="/brand/satukelas-logo-tight.png"
                alt="Satukelas Projects"
                width={120}
                height={36}
                unoptimized
                className="h-7 w-auto object-contain"
              />
            </div>
          </Link>
          <div className="grid items-end gap-6 sm:grid-cols-[minmax(0,1fr)_15rem]">
            <div>
              <p className="text-sm font-bold">Ruang kerja internal</p>
              <h1 className="mt-3 max-w-2xl text-4xl font-black leading-[0.98] tracking-[-0.035em] sm:text-6xl">Kelola konten dan metadata dari satu panel.</h1>
              <p className="mt-5 max-w-xl font-medium leading-relaxed">Akses ini dibatasi untuk administrator Satukelas Projects. Gunakan akun yang telah disiapkan pada Supabase atau konfigurasi server lokal.</p>
            </div>
            <div className="flex items-end justify-center border-b-2 border-black">
              <CharacterPerson variant="wrist-device" className="h-auto w-full max-w-[14rem] translate-y-[2px]" />
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-center border-t-2 border-black p-6 sm:p-10 lg:border-l-2 lg:border-t-0">
          <LockKeyhole aria-hidden="true" className="size-9" strokeWidth={2.5} />
          <h2 className="mt-5 text-3xl font-black">Login admin</h2>
          <p className="mt-2 text-sm font-medium leading-relaxed text-neutral-700">Masukkan email dan password administrator. Sesi lokal berakhir otomatis setelah delapan jam.</p>
          <div className="mt-7"><LoginForm next={next} /></div>
          <Link href="/" className="mt-6 inline-flex min-h-11 items-center justify-center text-sm font-bold underline decoration-2 underline-offset-4">Kembali ke website publik</Link>
        </section>
      </div>
    </main>
  );
}

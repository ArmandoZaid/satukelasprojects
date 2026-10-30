# Optional Cloudflare R2 object storage

## Mulai pengujian lokal (Bahasa Indonesia)

1. Gunakan `.env.r2.example` sebagai referensi, bukan pengganti `.env.local`. Tambahkan konfigurasi R2 ke `.env.local` melalui editor lokal. Jangan mengirim kunci melalui chat, screenshot, terminal output, atau Git.
2. Isi endpoint dasar S3 (tanpa nama bucket), Access Key ID, Secret Access Key, serta nama bucket aktual. Contoh nama yang disepakati adalah `satukelas-public` dan `satukelas-private`; sesuaikan jika nama di dashboard berbeda. Biarkan `R2_PUBLIC_BASE_URL` kosong untuk uji melalui proxy aplikasi; kedua bucket boleh tetap privat pada dashboard.
3. Hentikan server lokal lama dahulu, lalu jalankan dari root project:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL='' NEXT_PUBLIC_SUPABASE_ANON_KEY='' SUPABASE_SERVICE_ROLE_KEY='' STORAGE_PROVIDER=r2 npm run dev -- -p 3000
   ```

   Ini mengaktifkan R2 untuk berkas, tetapi mempertahankan database/auth lokal. Hanya environment proses ini yang berubah; konfigurasi Supabase/Vercel/Dokploy tidak diubah. Server yang diluncurkan dengan `STORAGE_PROVIDER=''` harus dihentikan dan diganti dengan perintah di atas agar R2 aktif.
4. Batas agregat default `R2_TOTAL_LIMIT_BYTES=9000000000` (9 GB desimal). `R2_PUBLIC_LIMIT_BYTES` dan `R2_PRIVATE_LIMIT_BYTES` opsional. Semua angka dalam byte dan diatur di environment backend, bukan UI admin atau kuota native R2. Batas ini bukan jaminan tagihan nol.
5. Setelah environment siap, jalankan `node scripts/verify-r2-local.mjs` dari root hanya jika server benar-benar memakai DB/auth lokal. Skrip ini melakukan mutasi berkas uji di R2 dan record lokal, lalu membersihkannya; tidak memakai data siswa asli. Guest denial diuji live; cross-school/assignment diuji melalui suite mock. Tidak ada migrasi otomatis berkas lama.

### Hasil verifikasi lokal

- `npm test`: 92 berkas tes, 1.203 tes lulus (termasuk 46 tes khusus R2 berbasis mock).
- `npx tsc --noEmit` dan `npm run build` default Turbopack: lulus. Build dilakukan ketika port dev tidak memiliki listener; tidak menggunakan kredensial R2/Supabase aktif.
- `npm run lint`: 0 error, 1 peringatan `<img>` lama pada halaman portfolio.
- HTTP lokal: `/` dan `/ar-demo` 200; `/admin/ar` redirect 307 ke login; route publik R2 saat dinonaktifkan 404; guest private proxy 404 dengan `private, no-store`.
- Koneksi R2 asli dari localhost **sudah diverifikasi** sesudah environment diisi: 23 pemeriksaan lulus (LIST kedua bucket, upload gambar publik/AR, PDF dan cover privat, kesesuaian byte, baca proxy, no-store, serta guest denial). Empat objek uji dan satu record buku lokal telah dihapus; 5 pemeriksaan cleanup lulus. Tidak ada commit/push/deploy; mutasi remote terbatas pada berkas uji R2 yang sudah dibersihkan.
- `npm audit --omit=dev` melaporkan 1 temuan kritis pada Next.js yang sudah terpasang. Pembaruan framework perlu diuji sebelum rilis produksi; tidak dilakukan perubahan versi otomatis dalam implementasi storage ini.

## Scope and activation

This is an opt-in object-storage adapter, not a database migration. Only the exact server environment value `STORAGE_PROVIDER=r2` selects R2 for new uploads. With it absent, existing local/Supabase upload behavior remains unchanged. No hosting configuration, Supabase connection variables, database schema, or existing records are changed by this integration.

Use `.env.r2.example` as a reference; securely supply values to the local server environment and restart Next.js. Do **not** replace `.env.local` wholesale. Never use `NEXT_PUBLIC_` for R2 credentials or import `r2-storage.ts` into client components: it has the `server-only` marker. The SDK uses explicitly provided credentials (no ambient AWS credential-chain lookup), the configured HTTPS R2 endpoint, and region `auto`.

Required variables:
- `R2_ENDPOINT`: `https://<account-id>.r2.cloudflarestorage.com` (jurisdiction-specific R2 hostnames ending in that suffix are supported).
- `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`: server-only object read/write credentials restricted to the two intended buckets, including ListObjectsV2 permission.
- `R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`: distinct bucket names. These buckets must already exist; the application never creates or reconfigures buckets.
- Optional `R2_PUBLIC_BASE_URL`: HTTPS origin of a custom domain or public R2 delivery domain **bound only to the public bucket**, without a path/query/credentials. Do not use the authenticated R2 API endpoint as a public URL.

Explicit R2 configuration/upload/listing errors never fall back to Supabase or disk. Public upload routes return a sanitized 503; existing private upload error handling remains intact. Private proxy errors remain uniform 404 for members and sanitized 500 for admins. Limits and errors do not result in successful upload responses.

## Public/private mapping

| Workflow | R2 bucket/key | Stored descriptor/URL |
|---|---|---|
| Admin public image upload | public: `media/<uuid>.<verified raster extension>` | `{url,name,size,storage:'r2'}`; name remains sanitized original name |
| AR target/model/video/audio | public: `ar/<uuid>.<validated extension>` | `{url,kind,size,contentType,storage:'r2'}` |
| Yearbook cover/page photo | private: `<book-id>/r2-<uuid>.<jpg/png/webp>` | existing `/api/yearbooks/<book-id>/assets/<filename>`; upload storage marker `r2` |
| Yearbook PDF | private: `<book-id>/r2-<uuid>.pdf` | exact existing `{url,filename,originalName,pageCount,size}` schema; `/api/yearbooks/<book-id>/pdf/<filename>` |

When the public domain is absent, public URLs use the controlled `/uploads/r2/[...key]` route. This route has no bucket selector, accepts only exactly two path segments with server-generated UUID filenames and an explicit media/AR extension allowlist, and always reads the public bucket. Private prefixes, PDFs, SVGs, traversal, and arbitrary object keys are rejected before SDK access. MIME types are determined from the allowlisted key rather than trusting remote object metadata; responses use `nosniff`. Successful public reads can cache for an hour; errors are `no-store`. Existing public URL validators accept the `/uploads/` namespace, so stored partner logos, CMS images, and AR sources continue working without a UI migration. A custom public domain also continues using existing HTTP(S) URL support.

**Private bucket setup is an operator security boundary:** leave its r2.dev/public access disabled, attach no public custom domain, and do not publish it through a Worker. The S3 object API cannot prove the dashboard's public-domain settings; this adapter does not claim to verify that configuration. Never bind the private bucket to `R2_PUBLIC_BASE_URL` or upload private data to the public bucket. The app has no signed-GET URL path and exposes no private R2 endpoint to clients.

Private GET handlers are unchanged: each request still verifies a current session, live member access, school, explicit book assignment, publication, same-book path and referenced asset/PDF descriptor. They retain `Cache-Control: private, no-store, max-age=0`, `Vary: Cookie`, `nosniff`, and uniform denial. Images still pass magic-byte/completeness/decode validation; PDF uploads still undergo deep parsing, encryption/page-count and structural checks; PDF reads use the existing bounded header/footer checks. AR format validation is unchanged. R2 is selected only **after** these validators.

## Compatibility and deletes

Existing stored public URLs are not rewritten or migrated. Existing unprefixed private filenames retain the previous Supabase-or-local reader/deleter selection, even after opting in. The `r2-` filename prefix is the persistent private provider descriptor: new R2 files are read/deleted only through R2, never guessed across providers, without adding database fields or loosening same-book checks. Keep original storage/credentials available for old records. Turning R2 off does not migrate R2 objects: marked reads fail closed until it is re-enabled; they never fall through to local/Supabase. Preserve this marker when backing up metadata.

Private helpers support provider-aware deletion, including the existing PDF/cover replacement and failed-mutation rollback calls. `deleteYearbookAsset` retains its boolean failure contract; PDF and low-level R2 deletes reject on failure. A failed deletion is not treated as a fallback operation. Existing CMS record deletion/cleanup policy is not redesigned: public images/AR objects have no new automatic garbage-collection workflow, and legacy book deletion only attempts the cleanup it already performed (PDF cleanup is best-effort). Unreferenced uploads, failed cleanup, and other preexisting objects still count toward capacity. Audit/garbage collection requires a separate retention procedure; do not assume deleting a content row empties its bucket.

## Where are the limits set?

They are **application environment guards**, parsed in `src/lib/r2-storage.ts`, not settings on an R2 bucket and not a Cloudflare native capacity cap.

| Variable | Default | Meaning |
|---|---:|---|
| `R2_TOTAL_LIMIT_BYTES` | `9000000000` | Aggregate current object bytes in both configured buckets plus incoming upload |
| `R2_PUBLIC_LIMIT_BYTES` | unset | Optional additional public-bucket guard |
| `R2_PRIVATE_LIMIT_BYTES` | unset | Optional additional private-bucket guard |
| `R2_FILE_IMAGE_MAX_BYTES` | `3145728` | Public/private raster image upload |
| `R2_FILE_PDF_MAX_BYTES` | `52428800` | Private PDF upload |
| `R2_FILE_MIND_MAX_BYTES` | `10485760` | AR tracking file |
| `R2_FILE_MODEL_MAX_BYTES` | `31457280` | GLB/self-contained GLTF |
| `R2_FILE_VIDEO_MAX_BYTES` | `52428800` | AR video |
| `R2_FILE_AUDIO_MAX_BYTES` | `15728640` | AR audio |

Values are positive safe-integer **bytes**. Empty optional limits mean their documented defaults; malformed/nonpositive limits fail uploads. Per-file overrides may **lower**, never raise, the existing validators' maximums; client UI hints retain their existing maxima and a stricter server rejection is shown as an upload error. Existing reads use original upper bounds so lowering a new-upload limit does not hide previously saved objects. The aggregate default is decimal 9 GB, not 9 GiB. A setting is applied after restarting the server, not through the CMS.

Before **each** upload, the adapter exhausts paginated `ListObjectsV2` calls for **both** buckets, with no prefix filter and no cached/local upload counter. This includes preexisting/unreferenced objects. Missing/malformed sizes, pagination token loops, list errors, and unavailable buckets abort before PUT. It checks both optional bucket guards and the aggregate guard, then uses an immutable random object key and `If-None-Match: *` to reject overwrite collisions. Exact equality with a guard is allowed; exceeding it is rejected.

Listing and PUT are serialized inside one module instance in one Node process. **There is no cross-process/replica lock, transaction, or hard capacity guarantee.** Other server instances, dashboard uploads, direct S3 clients, Workers, and concurrent external writes can race past the guard. Current ListObjectsV2 object sizes are not a billing inventory: incomplete multipart uploads, request charges, other buckets, and other Cloudflare products are not bounded here. Listing all objects per upload also consumes Class A operations and adds latency proportional to bucket object count. This is **not a billing cap**, Cloudflare account quota, or native R2 maximum-size setting. Use billing monitoring/alerts; a true multi-writer reservation guard needs shared transactional coordination and exclusive write paths. Keep private delivery proxy hosting bandwidth/CPU in cost estimates even where R2 egress is free.

## Operational boundaries and verification

- Live localhost-to-R2 verification used `node scripts/verify-r2-local.mjs` from the project root against the local-only DB/auth server. It uploaded tiny generated images, self-contained GLTF and a one-page PDF, verified hashes/read authorization, then removed its temporary book and four objects and confirmed object absence. The script never prints keys or session cookies. It creates temporary real R2 objects and a local yearbook; do not run it against an undesired backend. Record cleanup and byte-level checks passed. A strict equality check on the wire `Vary` header was corrected to token membership because Next.js appends router tokens while preserving `Cookie`.
- Bucket public-access/dashboard settings, custom domains/CORS, member cross-school behavior against real accounts, and production VPS/Vercel behavior remain unverified. Existing mock tests cover member isolation; the live check covers authorized admin access and guest denial.
- Existing uploads still pass through Next.js multipart handlers. R2 does not remove serverless request/response payload, memory, duration, or bandwidth limits. The proxy currently buffers bounded objects and does not implement HTTP Range. Prefer a custom public domain for public AR media at scale; verify actual host support before advertising 30/50 MiB uploads. A larger transport architecture requires private quarantine/validation, not skipping validators.
- For local-only database operation, continue using the already-established local DB process configuration. R2 variables do not change database routing. No Supabase environment edits or migrations are required.
- Tests: `npm test`; typecheck: `npx tsc --noEmit`; lint: `npm run lint`. Do not run `next build` while the active dev server shares `.next`; production build verification must use a stopped server or a separate authorized build directory without loading live backend credentials.

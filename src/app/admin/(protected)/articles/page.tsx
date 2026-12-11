'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit3, Eye, FileText, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import { addArticle, deleteArticle, getArticles, updateArticle } from '@/lib/data-service';
import type { Article } from '@/types';

type ArticleForm = Omit<Article, 'id' | 'created_at' | 'updated_at'>;

const emptyArticle: ArticleForm = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  cover_image: '',
  status: 'draft',
  published_at: undefined,
  seo_title: '',
  seo_description: '',
  seo_keywords: '',
  seo_canonical_url: '',
  seo_image: '',
  seo_no_index: false,
};

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [editing, setEditing] = useState<Article | null>(null);
  const [form, setForm] = useState<ArticleForm>(emptyArticle);
  // Snapshot form saat dialog edit dibuka; dipakai untuk mengirim hanya field yang diedit.
  const [initialForm, setInitialForm] = useState<ArticleForm>(emptyArticle);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const { success, error } = useAdminFeedback();

  const load = async () => {
    try {
      setArticles(await getArticles());
      setLoadError(null);
      setStatus('ready');
    } catch (err) {
      setLoadError(
        err instanceof Error && err.message
          ? err.message
          : 'Daftar artikel gagal dimuat. Muat ulang halaman untuk mencoba lagi.',
      );
      setStatus('error');
    }
  };

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  const startAdd = () => {
    setEditing(null);
    setForm(emptyArticle);
    setInitialForm(emptyArticle);
    setOpen(true);
  };

  const startEdit = (article: Article) => {
    setEditing(article);
    const snapshot: ArticleForm = {
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      cover_image: article.cover_image,
      status: article.status,
      seo_title: article.seo_title || '',
      seo_description: article.seo_description || '',
      seo_keywords: article.seo_keywords || '',
      seo_canonical_url: article.seo_canonical_url || '',
      seo_image: article.seo_image || '',
      seo_no_index: Boolean(article.seo_no_index),
    };
    setForm(snapshot);
    setInitialForm(snapshot);
    setOpen(true);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    // published_at tidak pernah dikirim dari klien: server mengisi tanggal transisi
    // dan mempertahankan tanggal yang sudah ada (termasuk presisi mikrodetik).
    const { published_at: _ignoredPublishedAt, ...formFields } = form;
    void _ignoredPublishedAt;
    const next: ArticleForm = {
      ...formFields,
      slug: slugify(form.slug || form.title),
      seo_no_index: form.status === 'draft' ? true : Boolean(form.seo_no_index),
    };

    try {
      const isEditing = Boolean(editing);
      let saved: boolean;
      if (editing) {
        // Baseline melewati normalisasi yang sama dengan `next`, jadi hanya edit pengguna yang terkirim.
        const baseline: ArticleForm = {
          ...initialForm,
          slug: slugify(initialForm.slug || initialForm.title),
          seo_no_index: initialForm.status === 'draft' ? true : Boolean(initialForm.seo_no_index),
        };
        const changes: Partial<Article> = {};
        for (const key of Object.keys(next) as (keyof ArticleForm)[]) {
          if (next[key] !== baseline[key]) {
            (changes as Record<string, unknown>)[key] = next[key];
          }
        }
        if (Object.keys(changes).length === 0) {
          setOpen(false);
          success({ title: 'Tidak ada perubahan', message: `"${next.title}" tidak berubah.` });
          return;
        }
        saved = await updateArticle(editing.id, changes);
      } else {
        saved = Boolean(await addArticle(next));
      }
      if (!saved) throw new Error('Artikel gagal disimpan.');

      setOpen(false);
      await load();
      success({
        title: isEditing ? 'Artikel diperbarui' : 'Artikel ditambahkan',
        message: `Perubahan untuk "${next.title}" sudah tersimpan.`,
      });
    } catch (err) {
      error({
        title: 'Artikel gagal disimpan',
        message: err instanceof Error && err.message
          ? err.message
          : 'Periksa koneksi database lalu coba lagi.',
      });
    }
  };

  const remove = async (article: Article) => {
    if (!confirm(`Hapus artikel "${article.title}"?`)) return;

    try {
      const deleted = await deleteArticle(article.id);
      if (!deleted) throw new Error('Artikel gagal dihapus.');
      await load();
      success({
        title: 'Artikel dihapus',
        message: `"${article.title}" sudah dihapus dari daftar.`,
      });
    } catch (err) {
      error({
        title: 'Artikel gagal dihapus',
        message: err instanceof Error && err.message
          ? err.message
          : 'Periksa koneksi database lalu coba lagi.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-black text-[#8766AC]">Publikasi editorial</p>
          <h1 className="mt-2 text-3xl font-black">Artikel dan insight</h1>
          <p className="mt-2 max-w-2xl text-sm font-medium text-neutral-700">Tulis konten, atur status publikasi, dan sesuaikan metadata setiap artikel.</p>
        </div>
        <Button onClick={startAdd} className="min-h-11 gap-2 border-2 border-black bg-[#FD5392] font-black text-black shadow-[2px_2px_0_0_#000]"><Plus className="size-4" /> Tulis artikel</Button>
      </header>

      {status === 'loading' && <div role="status" className="border-2 border-black bg-[#F6BF75] p-5 font-bold">Memuat daftar artikel...</div>}
      {status === 'error' && <div role="alert" className="border-2 border-black bg-[#F86F64] p-5 font-bold">{loadError || 'Daftar artikel gagal dimuat. Muat ulang halaman untuk mencoba lagi.'}</div>}
      {status === 'ready' && articles.length === 0 && <div role="status" className="border-2 border-black bg-white p-8 text-center"><FileText className="mx-auto size-9" /><h2 className="mt-3 text-xl font-black">Belum ada artikel</h2><p className="mt-2 text-sm font-medium">Tulis artikel pertama untuk membuat halaman `/articles` terisi.</p></div>}

      {articles.length > 0 && (
        <div className="overflow-x-auto border-2 border-black bg-white">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b-2 border-black bg-[#F8F6EF]"><tr><th className="p-4">Judul</th><th className="p-4">Status</th><th className="p-4">SEO</th><th className="p-4 text-right">Aksi</th></tr></thead>
            <tbody className="divide-y-2 divide-black">
              {articles.map((article) => <tr key={article.id}><td className="p-4"><strong className="block">{article.title}</strong><span className="text-xs text-neutral-600">/{article.slug}</span></td><td className="p-4"><span className={`border-2 border-black px-2 py-1 text-xs font-bold ${article.status === 'published' ? 'bg-[#00C6AE]' : 'bg-[#F6BF75]'}`}>{article.status === 'published' ? 'Terbit' : 'Draft'}</span></td><td className="p-4 text-xs font-bold">{article.seo_title || article.title}</td><td className="p-4"><div className="flex justify-end gap-2">{article.status === 'published' && <Link href={`/articles/${article.slug}`} target="_blank" aria-label={`Lihat ${article.title}`} className="flex size-11 items-center justify-center border-2 border-black bg-white"><Eye className="size-4" /></Link>}<button onClick={() => startEdit(article)} aria-label={`Edit ${article.title}`} className="flex size-11 items-center justify-center border-2 border-black bg-[#FFBD12]"><Edit3 className="size-4" /></button><button onClick={() => void remove(article)} aria-label={`Hapus ${article.title}`} className="flex size-11 items-center justify-center border-2 border-black bg-[#F86F64]"><Trash2 className="size-4" /></button></div></td></tr>)}
            </tbody>
          </table>
        </div>
      )}

      {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="article-dialog-title"><div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border-2 border-black bg-white p-5 shadow-[6px_6px_0_0_#000] sm:p-7"><div className="flex items-center justify-between border-b-2 border-black pb-4"><h2 id="article-dialog-title" className="text-xl font-black">{editing ? 'Edit artikel' : 'Tulis artikel'}</h2><button onClick={() => setOpen(false)} aria-label="Tutup dialog" className="flex size-11 items-center justify-center border-2 border-black"><X className="size-5" /></button></div><form onSubmit={save} className="mt-5 space-y-4 text-xs font-medium"><div className="space-y-1.5"><label htmlFor="article-title" className="font-bold">Judul *</label><Input id="article-title" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="border-2 border-black" /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-1.5"><label htmlFor="article-slug" className="font-bold">Slug</label><Input id="article-slug" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} className="border-2 border-black" /></div><div className="space-y-1.5"><label htmlFor="article-status" className="font-bold">Status</label><select id="article-status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as Article['status'] })} className="min-h-11 w-full border-2 border-black bg-white px-3 font-bold"><option value="draft">Draft</option><option value="published">Terbit</option></select></div></div><AdminImageInput id="article-cover" label="Gambar cover artikel" value={form.cover_image} onChange={(url) => setForm({ ...form, cover_image: url })} placeholder="https://..." helpText="Format JPG, PNG, WebP, GIF, SVG. Maksimal 3 MB per file." aspectRatio="video" /><div className="space-y-1.5"><label htmlFor="article-excerpt" className="font-bold">Ringkasan *</label><Textarea id="article-excerpt" required rows={3} value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} className="border-2 border-black" /></div><div className="space-y-1.5"><label htmlFor="article-content" className="font-bold">Isi artikel *</label><Textarea id="article-content" required rows={12} value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} className="border-2 border-black" /><p className="text-neutral-600">Pisahkan paragraf dengan satu baris kosong.</p></div><SeoFieldsEditor value={form} onChange={setForm} fallbackTitle={form.title || 'Judul artikel'} fallbackDescription={form.excerpt || 'Ringkasan artikel'} fallbackImage={form.cover_image} /><div className="flex justify-end gap-3 border-t-2 border-black pt-4"><Button type="button" variant="outline" onClick={() => setOpen(false)} className="border-2 border-black font-bold">Batal</Button><Button type="submit" className="border-2 border-black bg-[#FD5392] font-black text-black">Simpan artikel</Button></div></form></div></div>}
    </div>
  );
}

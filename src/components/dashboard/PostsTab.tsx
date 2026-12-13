import { useState, type FormEvent } from 'react';
import { FilePlus2, Globe, Trash2 } from 'lucide-react';
import { ImageUploadField } from '@/components/dashboard/ImageUploadField';
import { formatDate, POST_CATEGORY_LABELS, slugify } from '@/lib/format';
import {
  createPost,
  deleteMediaByUrl,
  deletePost,
  updatePost,
  uploadMediaImage,
} from '@/services/dataService';
import type { Post, PostCategory, PostStatus } from '@/types/database';

interface Props {
  posts: Post[];
  isStaff: boolean;
  userId: string;
  onRefresh: () => Promise<void>;
}

export function PostsTab({ posts, isStaff, userId, onRefresh }: Props) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PostCategory>('pengumuman');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<PostStatus>('published');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      let coverUrl: string | null = null;
      if (coverFile) {
        coverUrl = await uploadMediaImage(coverFile, 'posts');
      }

      const uniqueSlug = `${slugify(title)}-${Date.now().toString(36)}`;
      await createPost({
        title,
        slug: uniqueSlug,
        excerpt: excerpt || null,
        content,
        category,
        cover_url: coverUrl,
        status,
        published_at: status === 'published' ? new Date().toISOString() : null,
        author_id: userId,
      });
      setTitle('');
      setExcerpt('');
      setContent('');
      setCoverFile(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat artikel.');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(post: Post) {
    const nextStatus: PostStatus = post.status === 'published' ? 'draft' : 'published';
    await updatePost(post.id, {
      status: nextStatus,
      published_at: nextStatus === 'published' ? new Date().toISOString() : null,
    });
    await onRefresh();
  }

  async function handleDelete(post: Post) {
    if (!window.confirm('Hapus berita/pengumuman ini?')) return;
    await deletePost(post.id);
    await deleteMediaByUrl(post.cover_url);
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      {isStaff && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <FilePlus2 className="h-5 w-5 text-emerald-600" />
            Publikasikan Berita / Pengumuman
          </h3>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul berita atau pengumuman"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 sm:col-span-2"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PostCategory)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
            >
              {Object.entries(POST_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Ringkasan singkat (opsional)"
            className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          />

          <textarea
            rows={4}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Isi lengkap pengumuman atau berita..."
            className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          />

          <div className="mt-4">
            <ImageUploadField
              label="Foto Sampul Berita / Pengumuman"
              file={coverFile}
              onChange={setCoverFile}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PostStatus)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="published">Langsung Publikasikan</option>
              <option value="draft">Simpan sebagai Draft</option>
            </select>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Postingan'}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <div
            key={post.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div>
              {post.cover_url && (
                <img
                  src={post.cover_url}
                  alt={post.title}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                    {POST_CATEGORY_LABELS[post.category] ?? post.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      post.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {post.status === 'published' ? 'Tayang' : 'Draft'}
                  </span>
                </div>
                <h4 className="mt-3 text-base font-bold text-slate-900">{post.title}</h4>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(post.published_at ?? post.created_at)}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                  {post.excerpt || post.content}
                </p>
              </div>
            </div>

            {isStaff && (
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3">
                <button
                  type="button"
                  onClick={() => togglePublish(post)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {post.status === 'published' ? 'Jadikan Draft' : 'Publikasikan'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  title="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

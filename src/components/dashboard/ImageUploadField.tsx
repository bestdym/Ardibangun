import { useEffect, useId, useState, type ChangeEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';

interface Props {
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
}

export function ImageUploadField({ label, file, onChange }: Props) {
  const inputId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    onChange(selected);
    e.target.value = '';
  }

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>

      {previewUrl && file ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img
            src={previewUrl}
            alt="Pratinjau foto"
            className="h-44 w-full object-cover"
          />
          <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
            <span className="truncate font-medium">{file.name}</span>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 font-semibold text-rose-600 hover:bg-rose-50"
            >
              <X className="h-3.5 w-3.5" />
              Hapus
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40"
        >
          <ImagePlus className="h-6 w-6 text-emerald-600" />
          <span className="text-xs font-semibold text-slate-700">
            Klik untuk pilih foto (JPG, PNG, WebP)
          </span>
          <span className="text-[11px] text-slate-500">Opsional • Maksimal 5 MB</span>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      )}
    </div>
  );
}

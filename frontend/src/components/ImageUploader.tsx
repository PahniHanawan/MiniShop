import { useRef, useState } from 'react';
import { ImagePlus, RefreshCw } from 'lucide-react';

interface ImageUploaderProps {
  existingUrl?: string;
  selectedFile: File | null;
  error?: string;
  onSelect: (file: File | null) => void;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024;

export function ImageUploader({
  existingUrl,
  selectedFile,
  error,
  onSelect,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const validateAndSet = (file: File | null) => {
    setLocalError(null);
    if (!file) {
      onSelect(null);
      setPreviewUrl(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setLocalError('Format gambar harus JPG, PNG, atau WebP.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setLocalError('Ukuran gambar maksimal 2 MB.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    onSelect(file);
  };

  const displayUrl = previewUrl || existingUrl;
  const displayError = localError || error;

  return (
    <div className="field">
      <label className="field-label" htmlFor="product-image-input">
        Gambar Produk (JPG, PNG, WebP · Maks 2 MB)
      </label>

      <input
        ref={inputRef}
        id="product-image-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={(e) => validateAndSet(e.target.files?.[0] ?? null)}
      />

      <div
        role="button"
        tabIndex={0}
        aria-describedby={displayError ? 'product-image-error' : undefined}
        className={`upload-zone ${dragging ? 'dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          validateAndSet(e.dataTransfer.files?.[0] ?? null);
        }}
      >
        {displayUrl ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <img
              src={displayUrl}
              alt="Preview gambar produk"
              style={{
                width: '100%',
                maxWidth: 320,
                aspectRatio: '4 / 3',
                objectFit: 'cover',
                borderRadius: 8,
                border: '1px solid var(--border-subtle)',
              }}
            />
            <span className="btn btn-secondary btn-sm">
              <RefreshCw size={14} />
              {selectedFile ? `Ganti gambar (${selectedFile.name})` : 'Ganti gambar'}
            </span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '12px 0' }}>
            <ImagePlus size={28} color="var(--text-secondary)" />
            <div style={{ fontWeight: 600 }}>Klik atau seret file gambar ke sini</div>
            <div className="type-caption">Rasio disarankan 4:3 · JPG, PNG, atau WebP hingga 2 MB</div>
          </div>
        )}
      </div>

      {displayError && (
        <span id="product-image-error" className="field-error">
          {displayError}
        </span>
      )}
    </div>
  );
}

import { useEffect, useId, useRef, useState } from 'react';
import { api } from '../api.js';
import { resolveImageUrl } from '../utils/imageUrl.js';
import EntityImage from './EntityImage.jsx';
import { CloseIcon } from './Icons.jsx';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB, matches app/server/src/routes/uploads.js

function UploadGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M20 16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3" />
    </svg>
  );
}

/**
 * Reusable Multer image upload field (POST /api/uploads, field 'image', returns { url }).
 * Preserves existing `value` during edits unless the user picks a new file or clicks Remove.
 */
export default function ImageUploadField({
  label = 'Image',
  value,
  onChange,
  fallbackUrl,
  fallbackName = 'Image',
  helperText,
  onUploadingChange,
  variant = 'card',
  aspectClass = 'aspect-square',
  disabled = false,
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    };
  }, [previewObjectUrl]);

  const clearPreviewUrl = () => {
    setPreviewObjectUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const handleFile = async (file) => {
    if (!file || disabled || uploading) return;
    setError('');

    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Please choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    const nextPreview = URL.createObjectURL(file);
    setPreviewObjectUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextPreview;
    });

    setUploading(true);
    onUploadingChange?.(true);

    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/uploads', fd);
      const nextUrl = res?.url ?? res?.image_url ?? null;
      if (!nextUrl) throw new Error('Upload succeeded without a returned URL.');
      onChange?.(nextUrl);
      clearPreviewUrl();
    } catch (err) {
      clearPreviewUrl();
      setError(err?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled || uploading) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemove = () => {
    if (disabled || uploading) return;
    setError('');
    clearPreviewUrl();
    if (inputRef.current) inputRef.current.value = '';
    onChange?.(null);
  };

  const hasCustomValue = Boolean(value && String(value).trim());
  const displaySrc = previewObjectUrl || (hasCustomValue ? value : fallbackUrl || null);
  const showingDefaultOnly = !previewObjectUrl && !hasCustomValue && Boolean(fallbackUrl);

  return (
    <div className="image-upload-field">
      <div className="image-upload-label-row">
        <label htmlFor={inputId} className="image-upload-label">{label}</label>
        {showingDefaultOnly && <span className="pill-subtle caption">Default photo</span>}
        {uploading && <span className="pill-neutral caption">Uploading...</span>}
      </div>

      <div
        className={`image-upload-dropzone ${dragOver ? 'is-drag' : ''} ${disabled ? 'is-disabled' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !uploading) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <div className="image-upload-preview-wrap">
          <EntityImage
            src={displaySrc ? resolveImageUrl(displaySrc) : null}
            alt={label}
            fallbackName={fallbackName}
            variant={variant}
            aspectClass={aspectClass}
            fit="cover"
            className="image-upload-thumb"
          />
        </div>

        <div className="image-upload-body">
          <p className="image-upload-title">
            {uploading
              ? 'Uploading image...'
              : hasCustomValue
                ? 'Custom image selected'
                : 'Drag & drop or choose an image'}
          </p>
          <p className="muted caption image-upload-meta">
            JPEG, PNG, or WebP up to 5 MB
          </p>
          {helperText && <p className="muted caption image-upload-helper">{helperText}</p>}

          <div className="image-upload-actions">
            <label
              htmlFor={inputId}
              className={`button secondary image-upload-btn ${disabled || uploading ? 'is-disabled' : ''}`}
            >
              <UploadGlyph />
              <span>{hasCustomValue ? 'Replace' : 'Choose image'}</span>
            </label>
            {hasCustomValue && !uploading && (
              <button
                type="button"
                className="button ghost danger image-upload-btn"
                onClick={handleRemove}
                disabled={disabled}
              >
                <CloseIcon size={15} />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="image-upload-input"
          onChange={handleInputChange}
          disabled={disabled || uploading}
        />
      </div>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

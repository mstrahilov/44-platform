'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useUi44DialogFocus } from '@/components/ui44/Dialog';
import { Ui44RangeInput } from '@/components/ui44/Inputs';
import { profileCropRect, type CropCenter } from '@/lib/profileImageCrop';

export function ProfileImageCropDialog({
  file,
  busy,
  onCancel,
  onConfirm,
}: {
  file: File;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (avatar: File, fullImage: File) => Promise<void>;
}) {
  const [sourceUrl, setSourceUrl] = useState('');
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<CropCenter>({ x: 0.5, y: 0.5 });
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const dragRef = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const dialogRef = useUi44DialogFocus<HTMLElement>({ active: true, onDismiss: () => {
    if (!busy && !processing) onCancel();
  } });

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = () => setSourceUrl(typeof reader.result === 'string' ? reader.result : '');
    reader.readAsDataURL(file);
    return () => {
      if (reader.readyState === FileReader.LOADING) reader.abort();
    };
  }, [file]);

  async function confirm() {
    if (!sourceUrl || !dimensions || busy || processing) return;
    setProcessing(true);
    setError('');
    try {
      const image = await loadImage(sourceUrl);
      const crop = profileCropRect(image.naturalWidth, image.naturalHeight, zoom, center);
      const avatar = document.createElement('canvas');
      avatar.width = avatar.height = 1024;
      const avatarContext = avatar.getContext('2d');
      const full = document.createElement('canvas');
      const scale = Math.min(1, 4096 / Math.max(image.naturalWidth, image.naturalHeight));
      full.width = Math.max(1, Math.round(image.naturalWidth * scale));
      full.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const fullContext = full.getContext('2d');
      if (!avatarContext || !fullContext) throw new Error('Image processing unavailable');
      // Re-encoding removes camera metadata while retaining the full framing.
      for (const context of [avatarContext, fullContext]) {
        context.fillStyle = '#fff';
        context.fillRect(0, 0, context.canvas.width, context.canvas.height);
      }
      avatarContext.drawImage(image, crop.x, crop.y, crop.size, crop.size, 0, 0, 1024, 1024);
      fullContext.drawImage(image, 0, 0, full.width, full.height);
      const [avatarBlob, fullBlob] = await Promise.all([canvasJpeg(avatar), canvasJpeg(full)]);
      const stamp = Date.now();
      await onConfirm(
        new File([avatarBlob], `avatar-${stamp}.jpg`, { type: 'image/jpeg' }),
        new File([fullBlob], `profile-${stamp}.jpg`, { type: 'image/jpeg' }),
      );
    } catch (error) {
      setError(error instanceof Error && error.message !== 'Image encoding failed'
        ? error.message
        : 'Could not prepare this image. Please try another photo.');
    } finally {
      setProcessing(false);
    }
  }

  const crop = dimensions ? profileCropRect(dimensions.width, dimensions.height, zoom, center) : null;

  function beginDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (busy) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function dragImage(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const deltaX = event.clientX - drag.x;
    const deltaY = event.clientY - drag.y;
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    if (!dimensions || !crop) return;
    const next = profileCropRect(dimensions.width, dimensions.height, zoom, {
      x: crop.center.x + deltaX / Math.max(1, bounds.width),
      y: crop.center.y + deltaY / Math.max(1, bounds.height),
    });
    setCenter(next.center);
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <div className="profile-crop-overlay ui44-dialog-overlay" role="presentation">
      <button type="button" className="profile-crop-scrim ui44-dialog-scrim" aria-label="Cancel image editing" onClick={onCancel} disabled={busy || processing} />
      <section ref={dialogRef} className="profile-crop-dialog ui44-dialog-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip" role="dialog" aria-modal="true" aria-labelledby="profile-crop-title">
        <div className="profile-crop-header">
          <button type="button" className="profile-crop-text-button" onClick={onCancel} disabled={busy || processing}>Cancel</button>
          <h2 id="profile-crop-title" className="ui44-type ui44-type-subsection-title">Adjust profile photo</h2>
          <button type="button" className="profile-crop-text-button profile-crop-confirm" onClick={() => void confirm()} disabled={busy || processing || !dimensions}>
            {busy || processing ? 'Uploading…' : 'Use photo'}
          </button>
        </div>

        <div
          className="profile-crop-preview profile-crop-preview-full"
          style={dimensions ? {
            aspectRatio: `${dimensions.width} / ${dimensions.height}`,
            maxWidth: `min(440px, ${360 * dimensions.width / dimensions.height}px, ${45 * dimensions.width / dimensions.height}dvh)`,
          } : undefined}
          onPointerDown={beginDrag}
          onPointerMove={dragImage}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {sourceUrl ? <img src={sourceUrl} alt="Full photo for cropping" draggable={false}
            onLoad={event => setDimensions({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
            onError={() => setError('This image could not be opened. Please choose another photo.')} /> : null}
          {crop && dimensions && <div className="profile-crop-selection" aria-hidden="true" style={{
            left: `${crop.x / dimensions.width * 100}%`,
            top: `${crop.y / dimensions.height * 100}%`,
            width: `${crop.size / dimensions.width * 100}%`,
            height: `${crop.size / dimensions.height * 100}%`,
          }} />}
        </div>

        <div className="profile-crop-controls">
          <p className="profile-crop-instruction">Drag the square to choose your circular avatar. Your profile uses the full photo.</p>
          {error && <p role="alert" className="profile-crop-instruction">{error}</p>}
          <label>
            <span>Zoom</span>
            <Ui44RangeInput min="1" max="3" step="0.01" value={zoom} onChange={event => {
              const nextZoom = Number(event.target.value);
              if (dimensions && crop) setCenter(profileCropRect(dimensions.width, dimensions.height, nextZoom, crop.center).center);
              setZoom(nextZoom);
            }} />
          </label>
        </div>
      </section>
    </div>
  );
}

function canvasJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')), 'image/jpeg', 0.92,
  ));
}

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

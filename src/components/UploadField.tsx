'use client';

import { useId, useState, type ChangeEvent } from 'react';
import { getUploadErrorMessage, uploadPrivateItemFile, uploadPublicFile } from '@/lib/uploads';
import { uploadProcessedAudio } from '@/lib/audioUploads';
import { Ui44FileInput } from '@/components/ui44/Inputs';
import { studioAudioDisplayName } from '@/lib/audioFileName';
import { StudioTrackField } from '@/components/StudioTrackField';

export const AUDIO_UPLOAD_ACCEPT = 'audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/aac,audio/wav,audio/x-wav,audio/flac,audio/aiff,audio/x-aiff,audio/alac,.mp3,.m4a,.aac,.wav,.flac,.aif,.aiff';

type UploadFieldProps = {
  label: string;
  folder: string;
  userId: string;
  value: string;
  accept?: string;
  buttonLabel?: string;
  previewKind?: 'image' | 'file' | 'none';
  onChange: (nextValue: string) => void;
  onAudioMetadata?: (durationSeconds: number) => void;
  onAudioAnalysis?: (analysis: { durationSeconds: number | null; waveformPeaks: number[]; mimeType: string; fileSizeBytes: number }) => void;
  onFileNameChange?: (fileName: string) => void;
  hideLabel?: boolean;
  hideSuccessMessage?: boolean;
  hideActionsWhenPreviewed?: boolean;
  fullWidthAction?: boolean;
  storage?: 'public' | 'private-item' | 'audio-track';
  audioAssetId?: string;
  onAudioAssetChange?: (assetId: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  artworkSurface?: boolean;
  artworkAspectRatio?: 'square' | 'book';
  compactAudio?: boolean;
  compactFile?: boolean;
  displayName?: string;
  onRemove?: () => void;
};

export function UploadField({
  label,
  folder,
  userId,
  value,
  accept,
  buttonLabel = 'Upload file',
  previewKind,
  onChange,
  onAudioMetadata,
  onAudioAnalysis,
  onFileNameChange,
  hideLabel = false,
  hideSuccessMessage = true,
  hideActionsWhenPreviewed = false,
  fullWidthAction = false,
  storage = 'public',
  onAudioAssetChange,
  onUploadingChange,
  artworkSurface = false,
  artworkAspectRatio = 'square',
  compactAudio = false,
  compactFile = false,
  displayName,
  onRemove,
}: UploadFieldProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'status' | 'success' | 'error'>('status');

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    onUploadingChange?.(true);
    setMessage('');
    setMessageTone('status');

    try {
      const processed = storage === 'audio-track'
        ? await uploadProcessedAudio(file, status => { setMessageTone('status'); setMessage(status); })
        : null;
      const uploadedValue = processed?.streamUrl ?? (storage === 'private-item'
        ? (await uploadPrivateItemFile({ file, folder, userId })).path
        : (await uploadPublicFile({ file, folder, userId })).publicUrl);
      // Commit the durable upload before optional metadata work. Release-track
      // uploads use lightweight media metadata instead of decoding the entire file
      // in memory, which keeps phone uploads from competing with audio analysis.
      onChange(uploadedValue);
      onFileNameChange?.(file.name);
      if (processed) {
        onAudioAssetChange?.(processed.assetId);
        if (processed.durationSeconds && onAudioMetadata) onAudioMetadata(Math.ceil(processed.durationSeconds));
      }
      setMessageTone('success');
      setMessage('Upload complete.');
      if (!processed && accept?.includes('audio') && onAudioAnalysis) {
        void analyzeAudioFile(file).then(analysis => {
          if (analysis.durationSeconds && onAudioMetadata) onAudioMetadata(Math.ceil(analysis.durationSeconds));
          onAudioAnalysis(analysis);
        }).catch(() => undefined);
      } else if (!processed && accept?.includes('audio') && onAudioMetadata) {
        void readAudioDuration(file).then(duration => {
          if (duration) onAudioMetadata(Math.ceil(duration));
        });
      }
    } catch (error) {
      setMessageTone('error');
      setMessage(getUploadErrorMessage(error));
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      event.target.value = '';
    }
  }

  if (compactAudio || compactFile) {
    return (
      <div className="studio-track-controls">
        <StudioTrackField
          leading={compactFile
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h10l4 4v14H5zM15 3v5h4M10 4v2m0 2v2m0 2v2m-1 3h3v-3H9z" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l10-2v13M9 8l10-2" /><ellipse cx="6.5" cy="18.5" rx="2.5" ry="2" /><ellipse cx="16.5" cy="16.5" rx="2.5" ry="2" /></svg>}
          filled={Boolean(value) && !uploading}
          htmlFor={!value && !uploading ? inputId : undefined}
          removeLabel={compactFile ? 'Remove file' : 'Remove audio'}
          onRemove={value && !uploading ? () => {
            onChange(''); onAudioAssetChange?.(''); onFileNameChange?.(''); onRemove?.(); setMessage('');
          } : undefined}
        >
          <span role={uploading ? 'status' : undefined}>{uploading ? (compactFile ? 'Uploading file…' : 'Uploading audio…') : value ? displayName || (compactFile ? value.split('/').pop() : studioAudioDisplayName(undefined, value)) || (compactFile ? 'Uploaded file' : 'Uploaded audio') : buttonLabel}</span>
        </StudioTrackField>
        <Ui44FileInput id={inputId} accept={accept} onChange={handleFileChange} disabled={uploading} className="ui44-file-input-hidden" />
        {messageTone === 'error' && message ? <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error" role="alert">{message}</div> : null}
      </div>
    );
  }

  if (artworkSurface) {
    return (
      <div className="dashboard-field studio-artwork-upload">
        <label htmlFor={inputId} className={`studio-artwork-surface${artworkAspectRatio === 'book' ? ' studio-artwork-surface-book' : ''}${value ? ' studio-artwork-surface-filled' : ''}${uploading ? ' studio-artwork-surface-uploading' : ''}`} aria-label={value ? 'Replace artwork' : 'Upload artwork'}>
          {value ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="studio-artwork-image" src={value} alt="" />
            </>
          ) : null}
          <span className="studio-artwork-prompt">
            {uploading ? <span className="studio-artwork-spinner" aria-hidden="true" /> : <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="22" height="20" rx="3" /><circle cx="10" cy="11" r="2" /><path d="m5 22 7-7 5 5 4-4 4 3M26 23v7M22.5 26.5h7" /></svg>}
            <strong>Artwork</strong>
            <small>{uploading ? 'Uploading artwork…' : value ? 'Tap to replace' : 'Tap to upload'}</small>
          </span>
          <Ui44FileInput id={inputId} accept={accept} onChange={handleFileChange} disabled={uploading} className="ui44-file-input-hidden" />
        </label>
        {message && !(hideSuccessMessage && message === 'Upload complete.') ? (
          <div className={messageTone === 'error' ? 'dashboard-status dashboard-status-error ui44-status ui44-status-error' : messageTone === 'success' ? 'dashboard-status dashboard-status-success ui44-status ui44-status-success' : 'dashboard-status ui44-status'} role={messageTone === 'error' ? 'alert' : 'status'}>{message}</div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="dashboard-field" style={fullWidthAction ? { width: '100%', marginTop: '16px' } : undefined}>
      {!hideLabel && <div className="dashboard-field-label">{label}</div>}
      {value && previewKind !== 'none' && (previewKind === 'image' || accept?.includes('image')) ? (
        <div className="upload-preview upload-preview-image ui44-media-preview ui44-media-preview-image">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" />
          <button type="button" className="upload-preview-remove" aria-label={`Remove ${label}`} onClick={() => { onChange(''); onAudioAssetChange?.(''); onFileNameChange?.(''); }}>
            ×
          </button>
        </div>
      ) : value && previewKind !== 'none' ? (
        <div className="upload-preview upload-preview-file ui44-media-preview ui44-media-preview-file">
          <span>{value.split('/').pop() || 'Uploaded file'}</span>
          <button type="button" className="upload-preview-remove" aria-label={`Remove ${label}`} onClick={() => { onChange(''); onAudioAssetChange?.(''); }}>
            ×
          </button>
        </div>
      ) : null}
      {!(hideActionsWhenPreviewed && value) ? <div className="ui44-upload-actions" style={fullWidthAction ? { width: '100%', display: 'grid' } : undefined}>
        <label htmlFor={inputId} className={`os-button os-button-secondary os-button-compact${uploading ? ' ui44-upload-button-busy' : ''}`} style={fullWidthAction ? { width: '100%', display: 'flex', flex: '1 1 100%', boxSizing: 'border-box', justifyContent: 'center' } : undefined}>
          {uploading ? (storage === 'audio-track' ? 'Preparing…' : 'Uploading…') : buttonLabel}
        </label>
        <Ui44FileInput
          id={inputId}
          accept={accept}
          onChange={handleFileChange}
          disabled={uploading}
          className="ui44-file-input-hidden"
        />
      </div> : null}
      {message && !(hideSuccessMessage && message === 'Upload complete.') ? (
        <div
          className={messageTone === 'error' ? 'dashboard-status dashboard-status-error ui44-status ui44-status-error' : messageTone === 'success' ? 'dashboard-status dashboard-status-success ui44-status ui44-status-success' : 'dashboard-status ui44-status'}
          role={messageTone === 'error' ? 'alert' : 'status'}
        >
          {message}
        </div>
      ) : null}
    </div>
  );
}

function readAudioDuration(file: File) {
  return new Promise<number | null>(resolve => {
    const audio = document.createElement('audio');
    const objectUrl = URL.createObjectURL(file);
    let settled = false;
    const finish = (duration: number | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      audio.removeAttribute('src');
      try {
        audio.load();
      } catch {
        // Loading an empty source can throw in older WebKit builds.
      }
      URL.revokeObjectURL(objectUrl);
      resolve(duration);
    };
    const timeout = window.setTimeout(() => finish(null), 15_000);
    audio.preload = 'metadata';
    audio.addEventListener('loadedmetadata', () => {
      const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? Math.ceil(audio.duration) : null;
      finish(duration);
    }, { once: true });
    audio.addEventListener('error', () => finish(null), { once: true });
    audio.src = objectUrl;
    audio.load();
  });
}

async function analyzeAudioFile(file: File) {
  const durationFallback = readAudioDuration(file);
  try {
    const context = new AudioContext();
    const buffer = await context.decodeAudioData(await file.arrayBuffer());
    const channel = buffer.getChannelData(0);
    const bucketCount = 72;
    const bucketSize = Math.max(1, Math.floor(channel.length / bucketCount));
    const waveformPeaks = Array.from({ length: bucketCount }, (_, bucketIndex) => {
      let peak = 0;
      const start = bucketIndex * bucketSize;
      const end = Math.min(channel.length, start + bucketSize);
      for (let index = start; index < end; index += 1) peak = Math.max(peak, Math.abs(channel[index] ?? 0));
      return Number(peak.toFixed(3));
    });
    await context.close();
    return { durationSeconds: buffer.duration, waveformPeaks, mimeType: file.type || 'audio/mpeg', fileSizeBytes: file.size };
  } catch {
    return { durationSeconds: await durationFallback, waveformPeaks: [], mimeType: file.type || 'audio/mpeg', fileSizeBytes: file.size };
  }
}

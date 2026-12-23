'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { AUDIO_UPLOAD_ACCEPT, UploadField } from '@/components/UploadField';
import { SectionHeader } from '@/components/Ui';
import { Ui44SelectInput, Ui44TextInput } from '@/components/ui44/Inputs';

export type DraftSamplePreview = {
  title: string;
  previewUrl: string;
  durationSeconds: number | null;
  waveformPeaks: number[];
  mimeType: string | null;
  fileSizeBytes: number | null;
};

export function createDraftSamplePreview(): DraftSamplePreview {
  return { title: '', previewUrl: '', durationSeconds: null, waveformPeaks: [], mimeType: null, fileSizeBytes: null };
}

export function ensureSamplePreviewCount(current: DraftSamplePreview[], count: number) {
  const nextCount = Math.max(0, Math.min(30, count));
  if (current.length >= nextCount) return current.slice(0, nextCount);
  return [...current, ...Array.from({ length: nextCount - current.length }, createDraftSamplePreview)];
}

export function validateStudioBookMetadata(totalPages: string, samplePages: string, languageCode: string) {
  const total = totalPages ? Number(totalPages) : null;
  const sample = samplePages ? Number(samplePages) : null;
  if ((total !== null && (!Number.isInteger(total) || total <= 0))
    || (sample !== null && (!Number.isInteger(sample) || sample <= 0))) {
    return 'Book page counts must be positive whole numbers.';
  }
  if (total !== null && sample !== null && sample > total) {
    return 'Sample pages cannot exceed the total book pages.';
  }
  if (languageCode.trim() && !/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(languageCode.trim())) {
    return 'Use a language code such as en or en-US.';
  }
  return '';
}

export function StudioBookFields({ userId, previewUrl, onPreviewUrlChange, totalPages, onTotalPagesChange, samplePages, onSamplePagesChange, languageCode, onLanguageCodeChange, onUploadingChange }: {
  userId: string;
  previewUrl: string;
  onPreviewUrlChange: (value: string) => void;
  totalPages: string;
  onTotalPagesChange: (value: string) => void;
  samplePages: string;
  onSamplePagesChange: (value: string) => void;
  languageCode: string;
  onLanguageCodeChange: (value: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
}) {
  return (
    <section className="dashboard-form-section">
      <SectionHeader title="Native Reader" description="44OS currently supports PDF books. Upload a separate, page-limited PDF when you want Store visitors to read a sample." />
      <div className="dashboard-form-step ui44-panel ui44-panel-glass ui44-panel-overflow-visible">
        <UploadField label="Sample PDF (Optional)" folder="products/book-previews" userId={userId} value={previewUrl} accept="application/pdf,.pdf" buttonLabel="Upload sample PDF" onChange={onPreviewUrlChange} onUploadingChange={onUploadingChange} />
        <div className="dashboard-form-grid dashboard-form-grid-3 ui44-form-grid">
          <label className="dashboard-field">
            <span className="dashboard-field-label">Total Pages</span>
            <Ui44TextInput className="os-input-field" inputMode="numeric" value={totalPages} placeholder="Enter total pages" onChange={event => onTotalPagesChange(event.target.value.replace(/\D/g, ''))} />
          </label>
          <label className="dashboard-field">
            <span className="dashboard-field-label">Sample Pages</span>
            <Ui44TextInput className="os-input-field" inputMode="numeric" value={samplePages} placeholder="Enter sample pages" onChange={event => onSamplePagesChange(event.target.value.replace(/\D/g, ''))} />
          </label>
          <label className="dashboard-field">
            <span className="dashboard-field-label">Language</span>
            <Ui44TextInput className="os-input-field" value={languageCode} placeholder="Enter language code" onChange={event => onLanguageCodeChange(event.target.value.slice(0, 12))} aria-label="Book language code" />
          </label>
        </div>
      </div>
    </section>
  );
}

export function StudioAudioUploadField({ userId, value, folder, storage = 'public', audioAssetId, displayName, onChange, onAudioAssetChange, onFileNameChange, onAudioMetadata, onAudioAnalysis, onUploadingChange, compact = false }: {
  userId: string;
  value: string;
  folder: string;
  storage?: 'public' | 'audio-track';
  audioAssetId?: string;
  displayName?: string;
  onChange: (value: string) => void;
  onAudioAssetChange?: (assetId: string) => void;
  onFileNameChange?: (fileName: string) => void;
  onAudioMetadata?: (durationSeconds: number) => void;
  onAudioAnalysis?: (analysis: { durationSeconds: number | null; waveformPeaks: number[]; mimeType: string; fileSizeBytes: number }) => void;
  onUploadingChange?: (uploading: boolean) => void;
  compact?: boolean;
}) {
  const [uploadedFileName, setUploadedFileName] = useState('');
  const fileName = uploadedFileName || displayName || value.split('/').pop() || '';

  if (compact) return <UploadField
    label="Audio" folder={folder} userId={userId} value={value} storage={storage}
    audioAssetId={audioAssetId} accept={AUDIO_UPLOAD_ACCEPT} buttonLabel="Upload audio"
    compactAudio displayName={displayName} onChange={onChange}
    onAudioAssetChange={onAudioAssetChange} onFileNameChange={onFileNameChange}
    onAudioMetadata={onAudioMetadata} onAudioAnalysis={onAudioAnalysis} onUploadingChange={onUploadingChange}
  />;

  return (
    <div className="studio-audio-upload-field">
      <div className="dashboard-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-visible studio-audio-upload-file-status">
        <p className="dashboard-form-note studio-visual-empty">{fileName || 'No file uploaded yet.'}</p>
      </div>
      <UploadField
        label="Audio File"
        folder={folder}
        userId={userId}
        value={value}
        storage={storage}
        audioAssetId={audioAssetId}
        accept={AUDIO_UPLOAD_ACCEPT}
        buttonLabel={fileName ? 'Replace audio' : 'Upload audio'}
        previewKind="none"
        hideLabel
        hideSuccessMessage
        fullWidthAction
        onChange={onChange}
        onAudioAssetChange={onAudioAssetChange}
        onAudioMetadata={onAudioMetadata}
        onAudioAnalysis={onAudioAnalysis}
        onFileNameChange={fileName => {
          setUploadedFileName(fileName);
          onFileNameChange?.(fileName);
        }}
        onUploadingChange={onUploadingChange}
      />
    </div>
  );
}

export function StudioSamplePreviewFields({ userId, samples, onChange, onUploadingChange, showCount = true }: { userId: string; samples: DraftSamplePreview[]; onChange: Dispatch<SetStateAction<DraftSamplePreview[]>>; onUploadingChange?: (uploading: boolean) => void; showCount?: boolean }) {
  function update(index: number, patch: Partial<DraftSamplePreview>) {
    onChange(current => current.map((sample, sampleIndex) => sampleIndex === index ? { ...sample, ...patch } : sample));
  }
  return (
    <section className="dashboard-form-section studio-tracks-section">
      <div className={`studio-sample-preview-header${showCount ? '' : ' studio-sample-preview-header-stacked'}`}>
        <SectionHeader
          title="Sample Previews"
          description="Add each sample preview title and audio file."
          showDescription
        />
        {showCount ? <label className="dashboard-field studio-native-short-field studio-sample-preview-count-field">
          <span className="dashboard-field-label">Sample Previews</span>
          <Ui44SelectInput value={samples.length || ''} onChange={event => onChange(current => ensureSamplePreviewCount(current, Number(event.target.value)))}>
            <option value="">Select number of previews</option>
            {Array.from({ length: 30 }, (_, index) => index + 1).map(count => <option key={count} value={count}>{count}</option>)}
          </Ui44SelectInput>
        </label> : null}
      </div>
      <div className="dashboard-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip studio-track-panel">
        <div className="dashboard-track-editor-list">
          {samples.map((sample, index) => (
            <div className="dashboard-track-editor-row" key={`sample-${index}`}>
              <div className="dashboard-track-editor-copy">
                <label className="dashboard-field studio-track-title-field">
                  <span className="dashboard-field-label">Sample Preview {index + 1}</span>
                  <Ui44TextInput className="os-input-field" value={sample.title} placeholder="Enter title" onChange={event => update(index, { title: event.target.value })} />
                </label>
                <StudioAudioUploadField
                  compact
                  folder="products/sample-previews"
                  userId={userId}
                  value={sample.previewUrl}
                  onChange={previewUrl => update(index, previewUrl ? { previewUrl } : {
                    previewUrl: '', durationSeconds: null, waveformPeaks: [], mimeType: null, fileSizeBytes: null,
                  })}
                  onUploadingChange={onUploadingChange}
                  onAudioAnalysis={analysis => update(index, {
                    durationSeconds: analysis.durationSeconds,
                    waveformPeaks: analysis.waveformPeaks,
                    mimeType: analysis.mimeType,
                    fileSizeBytes: analysis.fileSizeBytes,
                  })}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

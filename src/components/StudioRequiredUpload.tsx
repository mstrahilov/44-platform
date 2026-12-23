'use client';

import { SectionHeader } from '@/components/Ui';
import { UploadField } from '@/components/UploadField';
import type { ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  emptyMessage?: string;
  displayName?: string;
  hasExistingFile?: boolean;
  folder: string;
  storage?: 'public' | 'private-item' | 'audio-track';
  userId: string;
  value: string;
  accept: string;
  onChange: (nextValue: string) => void;
  onUploadingChange: (uploading: boolean) => void;
  children?: ReactNode;
  compact?: boolean;
};

/** Required Studio files share the same empty panel and action treatment as Visuals. */
export function StudioRequiredUpload({
  title,
  description,
  emptyMessage = 'No file uploaded yet.',
  displayName,
  hasExistingFile = false,
  folder,
  storage = 'public',
  userId,
  value,
  accept,
  onChange,
  onUploadingChange,
  children,
  compact = false,
}: Props) {
  const fileName = value.split('/').pop() || displayName || '';

  return (
    <section className="dashboard-form-section studio-required-upload-section">
      <SectionHeader title="Uploads" description={description} showDescription />
      <div className="studio-required-upload-controls">
        {!compact && <div className="dashboard-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-visible studio-feature-panel studio-visuals-panel">
          <p className="dashboard-form-note studio-visual-empty">{fileName || emptyMessage}</p>
        </div>}
        {children ?? <UploadField
            label={title}
            hideLabel
            folder={folder}
            storage={storage}
            userId={userId}
            value={value}
            accept={accept}
            previewKind="none"
            compactFile={compact}
            displayName={displayName}
            buttonLabel={fileName || hasExistingFile ? 'Replace file' : 'Upload file'}
            onChange={onChange}
            onUploadingChange={onUploadingChange}
          />}
      </div>
    </section>
  );
}

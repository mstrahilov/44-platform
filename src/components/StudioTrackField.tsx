'use client';

import type { ReactNode } from 'react';
import styles from './StudioTrackField.module.css';

export function StudioTrackField({ leading, children, filled = false, htmlFor, onClick, onRemove, removeLabel }: {
  leading: ReactNode;
  children: ReactNode;
  filled?: boolean;
  htmlFor?: string;
  onClick?: () => void;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  const content = <><span className={styles.leading}>{leading}</span><span className={styles.copy}>{children}</span></>;
  return (
    <div className={`${styles.field}${filled ? ` ${styles.filled}` : ''}`}>
      {htmlFor ? <label className={styles.content} htmlFor={htmlFor}>{content}</label>
        : onClick ? <button type="button" className={styles.content} onClick={onClick}>{content}</button>
          : <div className={styles.content}>{content}</div>}
      {onRemove ? <button type="button" className={styles.remove} aria-label={removeLabel} onClick={onRemove}>×</button> : null}
    </div>
  );
}

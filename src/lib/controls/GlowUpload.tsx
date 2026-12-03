import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { CheckIcon, UploadIcon } from '../core/icons';
import { useTween } from '../core/hooks';
import { clamp } from '../core/math';
import { cx } from '../core/cx';
import { GlowRing } from '../core/GlowRing';

export type UploadStatus = 'uploading' | 'done';

export interface GlowUploadProps extends HTMLAttributes<HTMLDivElement> {
  fileName: ReactNode;
  /** 0..1 */
  progress: number;
  /** Defaults to `done` once progress reaches 1. */
  status?: UploadStatus;
  doneLabel?: ReactNode;
}

export function GlowUpload({
  fileName,
  progress,
  status,
  doneLabel = 'Done',
  className,
  style,
  ...rest
}: GlowUploadProps) {
  const p = clamp(progress);
  const done = (status ?? (p >= 1 ? 'done' : 'uploading')) === 'done';
  const glow = useTween(done ? 1 : 0, { duration: 0.2 });
  return (
    <div
      className={cx('ll-glow ll-upload', done && 'is-done', className)}
      data-ll-track=""
      style={{ '--ll-i': 0.12 + 0.35 * p + 0.53 * glow, '--ll-p': p, ...style } as CSSProperties}
      {...rest}
    >
      <GlowRing />
      <span className="ll-upload__icon">
        <span className="ll-upload__glyph" style={{ opacity: 1 - glow }}>
          <UploadIcon width={18} height={18} />
        </span>
        <span className="ll-upload__glyph is-check" style={{ opacity: glow, transform: `scale(${0.6 + 0.4 * glow})` }}>
          <CheckIcon width={18} height={18} />
        </span>
      </span>
      <span className="ll-upload__body">
        <span className="ll-upload__name">{fileName}</span>
        <span
          className="ll-upload__bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(p * 100)}
        >
          <span className="ll-upload__fill" />
        </span>
      </span>
      <span className="ll-upload__meta" aria-live="polite">
        {done ? doneLabel : `${Math.round(p * 100)}%`}
      </span>
    </div>
  );
}

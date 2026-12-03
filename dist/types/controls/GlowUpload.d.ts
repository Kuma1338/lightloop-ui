import type { HTMLAttributes, ReactNode } from 'react';
export type UploadStatus = 'uploading' | 'done';
export interface GlowUploadProps extends HTMLAttributes<HTMLDivElement> {
    fileName: ReactNode;
    /** 0..1 */
    progress: number;
    /** Defaults to `done` once progress reaches 1. */
    status?: UploadStatus;
    doneLabel?: ReactNode;
}
export declare function GlowUpload({ fileName, progress, status, doneLabel, className, style, ...rest }: GlowUploadProps): import("react").JSX.Element;

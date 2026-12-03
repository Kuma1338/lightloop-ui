import { cx } from './cx';

/**
 * The rainbow outline + bloom that every glowing control wears.
 * Brightness comes from `--ll-i` (control state) and `--ll-hit` (the light
 * passing by); colours rotate with `--ll-spin`.
 */
export function GlowRing({ className }: { className?: string }) {
  return (
    <span className={cx('ll-ring', className)} aria-hidden>
      <span className="ll-ring__bloom">
        <i />
      </span>
      <i className="ll-ring__line" />
    </span>
  );
}

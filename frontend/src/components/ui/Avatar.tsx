import { initials } from '../../utils/format';

const GRADIENT = 'linear-gradient(135deg, #8B5CF6, #EC4899, #22D3EE)';

export function Avatar({
  name,
  src,
  size = 36,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{ width: size, height: size }}
        className="rounded-full object-cover border border-[var(--border)]"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size, background: GRADIENT, fontSize: size * 0.36 }}
      className="rounded-full flex items-center justify-center text-white font-semibold shrink-0"
    >
      {initials(name || '?')}
    </div>
  );
}

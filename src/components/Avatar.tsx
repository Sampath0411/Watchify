import { avatarClassName } from '@/lib/avatar-presets';

/** Default-DP avatar: a preset gradient with the user's initial. Uploads are never rendered. */
export function Avatar({
  name,
  avatar,
  className = '',
}: {
  name: string;
  avatar: string;
  className?: string;
}) {
  const initial = (name.trim()[0] ?? '?').toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ${avatarClassName(avatar)} ${className}`}
    >
      {initial}
    </span>
  );
}

export interface AvatarPreset {
  id: string;
  label: string;
  className: string;
}

/** The only profile photos allowed: four monochrome defaults. No uploads. */
export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'default-1', label: 'Paper', className: 'bg-gradient-to-br from-white to-neutral-300 text-black' },
  { id: 'default-2', label: 'Ink', className: 'bg-gradient-to-br from-neutral-700 to-black text-white' },
  { id: 'default-3', label: 'Silver', className: 'bg-gradient-to-br from-neutral-100 via-neutral-400 to-neutral-200 text-black' },
  { id: 'default-4', label: 'Mono', className: 'bg-gradient-to-br from-neutral-500 to-neutral-900 text-white' },
];

export function isDefaultAvatar(value: string): boolean {
  return AVATAR_PRESETS.some((preset) => preset.id === value);
}

export function avatarClassName(value: string): string {
  return AVATAR_PRESETS.find((preset) => preset.id === value)?.className ?? 'bg-white text-black';
}

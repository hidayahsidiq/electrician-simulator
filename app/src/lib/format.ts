export const formatTime = (start: number | null): string => {
  if (!start) return '0:00';
  const s = Math.max(0, Math.floor((Date.now() - start) / 1000));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

export const newId = (prefix: string) =>
  `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

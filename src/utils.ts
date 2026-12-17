export const formatTime = (seconds = 0) => {
  if (!Number.isFinite(seconds)) return '0:00';
  const value = Math.max(0, Math.floor(seconds));
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
};
export const formatBytes = (bytes = 0) => bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`;
export const initials = (title: string) => title.split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();


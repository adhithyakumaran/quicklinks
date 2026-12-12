export function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error('Missing environment variable: ' + name);
  return value;
}
export const publicUrl = () => process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const FREE_QUOTA_BYTES = 100 * 1024 * 1024;
export const MIME_ALLOWLIST = new Set([
  'application/pdf','image/jpeg','image/png','image/gif','image/webp','image/svg+xml',
  'text/plain','text/csv','text/markdown','application/json','application/zip',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'video/mp4','video/webm','audio/mpeg','audio/mp4','audio/wav','audio/ogg'
]);
export const INLINE_MIME = new Set(['application/pdf','image/jpeg','image/png','image/gif','image/webp','video/mp4','video/webm','audio/mpeg','audio/mp4','audio/wav','audio/ogg','text/plain']);
export const safeSlug = (slug: string) => /^[a-z0-9][a-z0-9-]{2,63}$/.test(slug);
export const randomSlug = () => crypto.randomUUID().replaceAll('-','').slice(0,10);

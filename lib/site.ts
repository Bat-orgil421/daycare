/**
 * Returns the canonical site origin for metadata, sitemap, and robots.txt.
 */
export function getSiteUrl(): string {
  const raw =
    process.env.APP_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : '') ||
    'http://localhost:3000';

  try {
    return new URL(raw).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

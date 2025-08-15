export async function resolveResourceUrl(input: { external_url: string | null, bucket: string | null, path: string | null }): Promise<string | null> {
  if (input.external_url) return input.external_url;
  if (input.bucket && input.path) {
    const u = new URL('/api/media/authorize', process.env.NEXT_PUBLIC_APP_URL);
    u.searchParams.set('bucket', input.bucket);
    u.searchParams.set('path', input.path);
    const res = await fetch(u.toString(), { cache: 'no-store' });
    if (!res.ok) return null;
    const { url } = await res.json();
    return url as string;
  }
  return null;
}

import { createServerClient } from '@/lib/supabase/server';
export async function getSignedUrl(bucket: string, path: string, expiresIn = 60) {
  const supabase = createServerClient();
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}

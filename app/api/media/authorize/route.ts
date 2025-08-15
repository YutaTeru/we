import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { canAccessMedia } from '@/lib/rls';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const bucket = searchParams.get('bucket');
  const path = searchParams.get('path');
  if (!bucket || !path) return NextResponse.json({ error: 'Bad request' }, { status: 400 });

  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const ok = await canAccessMedia(user.id, bucket, path);
  if (!ok) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 60);
  if (error || !data?.signedUrl) return NextResponse.json({ error: error?.message || 'sign error' }, { status: 500 });

  return NextResponse.json({ url: data.signedUrl });
}

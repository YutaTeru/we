'use server';
import { cookies } from 'next/headers';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import type { Database } from '@/types/database';

export async function saveProgress(lessonId: string, positionSec: number) {
  const supabase = createServerComponentClient<Database>({ cookies });
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Unauthorized');
  await supabase.from('progress').upsert({
    lesson_id: lessonId,
    user_id: session.user.id,
    position_sec: Math.floor(positionSec),
  });
}

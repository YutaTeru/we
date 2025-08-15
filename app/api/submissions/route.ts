import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

const schema = z.object({
  exercise_id: z.string().uuid(),
  answer: z.any(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Fetch exercise for simple grading if choice
  const { data: ex } = await supabase.from('exercises').select('type,payload').eq('id', parsed.data.exercise_id).single();
  let score: number | null = null;
  if (ex?.type === 'choice') {
    const correct = ex.payload?.correct;
    score = parsed.data.answer === correct ? 1 : 0;
  }

  const { error } = await supabase.from('submissions').insert({
    exercise_id: parsed.data.exercise_id,
    user_id: user.id,
    answer: parsed.data.answer,
    score,
  } as any);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, score });
}

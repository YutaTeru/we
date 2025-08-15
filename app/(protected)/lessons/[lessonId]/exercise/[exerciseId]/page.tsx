import Choice from '@/components/exercise/Choice';
import Cloze from '@/components/exercise/Cloze';
import { createServerClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function ExercisePage({ params }: { params: { lessonId: string; exerciseId: string } }) {
  const supabase = createServerClient();
  const { data: e } = await supabase.from('exercises').select('id, type, prompt, payload').eq('id', params.exerciseId).maybeSingle();
  if (!e) notFound();
  return (
    <section className="card">
      <p><Link href={`/lessons/${params.lessonId}/exercise`} className="btn">← 練習一覧へ</Link></p>
      {e.type === 'choice' ? (
        <Choice exerciseId={e.id} prompt={e.prompt ?? ''} options={e.payload?.options ?? []} correct={e.payload?.correct} />
      ) : (
        <Cloze exerciseId={e.id} prompt={e.prompt ?? ''} placeholder={e.payload?.placeholder ?? 'Type here...'} />
      )}
    </section>
  );
}

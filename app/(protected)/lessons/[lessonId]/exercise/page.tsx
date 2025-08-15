import Link from 'next/link';
import { createServerClient } from '@/lib/supabase/server';

export default async function LessonExercises({ params }: { params: { lessonId: string } }) {
  const supabase = createServerClient();
  const { data: ex, error } = await supabase.from('exercises').select('id, type, prompt').eq('lesson_id', params.lessonId).order('created_at', { ascending: true });
  return (
    <section className="card">
      <h2>練習問題</h2>
      {error && <p className="muted">読み込みエラー: {error.message}</p>}
      <ul>
        {(ex ?? []).map(e => (
          <li key={e.id} style={{margin:'8px 0'}}>
            <Link className="btn" href={`/lessons/${params.lessonId}/exercise/${e.id}`}>{e.type}: {e.prompt?.slice(0, 40)}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

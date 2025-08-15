import Link from 'next/link';
import { createServerClient } from '@/lib/supabase/server';

type Lesson = { id: string; title: string; summary: string | null };

export default async function LibraryPage() {
  const supabase = createServerClient();
  const { data: lessons, error } = await supabase
    .from('lessons')
    .select('id, title, summary')
    .order('created_at', { ascending: true })
    .limit(20);

  const demos: Lesson[] = [
    { id: 'demo-1', title: 'Demo Lesson: Conversation 1', summary: 'Public audio sample' },
    { id: 'demo-2', title: 'Demo Lesson: Conversation 2', summary: 'Public audio sample' },
  ];

  const rows: Lesson[] = lessons && lessons.length > 0 ? lessons as Lesson[] : demos;

  return (
    <section className="card">
      <h2>レッスン一覧</h2>
      {error && <p className="muted">DB取得エラー: {error.message}（デモレッスンで代替表示）</p>}
      <div className="grid" style={{marginTop: 12}}>
        {rows.map(l => (
          <div key={l.id} className="card">
            <h3>{l.title}</h3>
            {l.summary && <p className="muted">{l.summary}</p>}
            <Link className="btn" href={`/lessons/${l.id}`}>開く</Link>
          </div>
        ))}
      </div>
    </section>
  );
}

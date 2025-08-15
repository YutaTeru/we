import AudioPlayer, { type Track } from '@/components/audio/AudioPlayer';
import FileViewer from '@/components/viewer/FileViewer';
import { saveProgress } from './actions';
import { createServerClient } from '@/lib/supabase/server';
import { resolveResourceUrl } from '@/lib/url';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const DEMO_SOURCES: Record<string, string> = {
  'demo-1': 'https://efczjgmtjchthxelhndm.supabase.co/storage/v1/object/public/English%20Audio/lesson%202%20.mp3',
  'demo-2': 'https://efczjgmtjchthxelhndm.supabase.co/storage/v1/object/public/English%20Audio/Vocaroo%201bY3EMrkh9Hw.mp3',
};

export default async function LessonPage({ params }: { params: { lessonId: string } }) {
  const id = params.lessonId;
  const supabase = createServerClient();

  // Load progress
  const { data: prog } = await supabase.from('progress').select('position_sec').eq('lesson_id', id).maybeSingle();
  const startAt = prog?.position_sec ?? 0;

  // Fetch items
  const { data: items } = await supabase
    .from('lesson_items')
    .select('id,item_type,ref_id,sort_order')
    .eq('lesson_id', id)
    .order('sort_order', { ascending: true });

  let title = 'レッスン';
  let audioUrl: string | null = null;
  const tracks: Track[] = [];
  const attachments: { id: string; url: string }[] = [];
  let exerciseCount = 0;

  if (items && items.length > 0) {
    const audioItem = items.find(i => i.item_type === 'audio');
    if (audioItem) {
      const { data: media } = await supabase.from('media_assets').select('bucket,path,external_url').eq('id', audioItem.ref_id).maybeSingle();
      if (media) audioUrl = await resolveResourceUrl(media as any);

      const { data: subs } = await supabase.from('transcripts').select('bucket,path,external_url,lang').eq('media_id', audioItem.ref_id);
      if (subs) {
        for (const s of subs) {
          const src = s.external_url ?? (await (async () => {
            if (!s.bucket || !s.path) return null;
            const u = new URL('/api/media/authorize', process.env.NEXT_PUBLIC_APP_URL);
            u.searchParams.set('bucket', s.bucket);
            u.searchParams.set('path', s.path);
            const r = await fetch(u.toString(), { cache: 'no-store' });
            if (!r.ok) return null;
            const { url } = await r.json();
            return url as string;
          })());
          if (src) tracks.push({ src, kind: 'subtitles', srclang: s.lang ?? 'en', label: s.lang?.toUpperCase() ?? 'EN' });
        }
      }
    }
    const fileItems = items.filter(i => i.item_type === 'file');
    for (const fi of fileItems) {
      const { data: media } = await supabase.from('media_assets').select('bucket,path,external_url').eq('id', fi.ref_id).maybeSingle();
      if (media) {
        const url = await resolveResourceUrl(media as any);
        if (url) attachments.push({ id: fi.id, url });
      }
    }
    exerciseCount = items.filter(i => i.item_type === 'exercise').length;
  } else {
    if (DEMO_SOURCES[id]) {
      title = id === 'demo-1' ? 'Demo Lesson: Conversation 1' : 'Demo Lesson: Conversation 2';
      audioUrl = DEMO_SOURCES[id];
    }
  }

  if (!audioUrl) notFound();

  async function onTick(sec: number) {
    'use server';
    await saveProgress(id, sec);
  }

  return (
    <section className="card">
      <h2>{title}</h2>
      <p className="muted">MVP: 5秒ごとに進捗保存 / 字幕は `<track>` で読込</p>
      <AudioPlayer src={audioUrl} startAt={startAt} onTime={onTick as any} tracks={tracks} />
      {attachments.length > 0 && (
        <div style={{marginTop:16}}>
          <h3>添付ファイル</h3>
          {attachments.map(a => (
            <div key={a.id} className="card" style={{marginTop:8}}>
              <FileViewer url={a.url} />
            </div>
          ))}
        </div>
      )}
      <div style={{marginTop:16}}>
        <Link className="btn" href={`/lessons/${id}/exercise`}>練習問題へ（{exerciseCount} 問）</Link>
      </div>
    </section>
  );
}

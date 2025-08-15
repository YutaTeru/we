import { createServerClient } from '@/lib/supabase/server';

export async function canAccessMedia(userId: string, bucket: string, path: string) {
  const supabase = createServerClient();

  // 1) Find media by bucket+path
  const { data: media, error: mErr } = await supabase
    .from('media_assets')
    .select('id')
    .eq('bucket', bucket)
    .eq('path', path)
    .maybeSingle();

  if (mErr) {
    console.error('media lookup error', mErr);
    return false;
  }
  if (!media?.id) return false;

  // 2) Find lesson that links this media
  const { data: li, error: liErr } = await supabase
    .from('lesson_items')
    .select('lesson_id')
    .eq('ref_id', media.id)
    .in('item_type', ['audio','file'])
    .order('sort_order', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (liErr) {
    console.error('lesson_items error', liErr);
    return false;
  }
  if (!li?.lesson_id) return false;

  // 3) Resolve course from lesson
  const { data: lesson, error: lErr } = await supabase
    .from('lessons')
    .select('course_id')
    .eq('id', li.lesson_id)
    .maybeSingle();

  if (lErr || !lesson?.course_id) return false;

  const { data: course, error: cErr } = await supabase
    .from('courses')
    .select('is_public, owner_id')
    .eq('id', lesson.course_id)
    .maybeSingle();

  if (cErr || !course) return false;

  // Access if public course or owner
  if (course.is_public) return true;
  if (course.owner_id === userId) return true;

  // TODO: add enrollment table check here
  return false;
}

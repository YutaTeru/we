export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];
export interface Database {
  public: {
    Tables: {
      courses: { Row: { id: string; title: string; description: string | null; is_public: boolean; owner_id: string; created_at: string; }; };
      lessons: { Row: { id: string; course_id: string | null; title: string; summary: string | null; created_at: string; }; };
      media_assets: { Row: { id: string; bucket: string | null; path: string | null; mime: string | null; duration_sec: number | null; external_url: string | null; created_at: string; }; };
      lesson_items: { Row: { id: string; lesson_id: string; item_type: 'audio' | 'file' | 'exercise'; ref_id: string; sort_order: number; }; };
      progress: { Row: { lesson_id: string; user_id: string; position_sec: number | null; completed_at: string | null; }; };
      exercises: { Row: { id: string; lesson_id: string; type: string; prompt: string | null; payload: any; created_at: string; }; };
      submissions: { Row: { id: string; exercise_id: string; user_id: string; answer: any; score: number | null; graded_at: string | null; created_at: string; }; };
      transcripts: { Row: { id: string; media_id: string; lang: string; bucket: string | null; path: string | null; external_url: string | null; offset_ms: number | null; }; };
      enrollments: { Row: { user_id: string; course_id: string; role: string | null; created_at: string; }; };
    }
  }
}

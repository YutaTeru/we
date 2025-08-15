'use client';
import { useState } from 'react';

export default function Cloze({ exerciseId, prompt, placeholder = 'Type here...' }: { exerciseId: string; prompt: string; placeholder?: string }) {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exercise_id: exerciseId, answer: text.trim() }) });
      await res.json();
      setSaved(true);
    } finally { setLoading(false); }
  };

  return (
    <div className="card">
      <p><strong>{prompt}</strong></p>
      <textarea value={text} onChange={e=>setText(e.target.value)} rows={3} placeholder={placeholder} style={{width:'100%', padding:8, borderRadius:8, border:'1px solid #5554'}} />
      <div style={{marginTop:8}}>
        <button className="btn" onClick={onSubmit} disabled={!text.trim() || loading}>保存</button>
        {saved && <span style={{marginLeft:8}}>💾 保存しました</span>}
      </div>
    </div>
  );
}

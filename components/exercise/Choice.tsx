'use client';
import { useState } from 'react';

export default function Choice({ exerciseId, prompt, options, correct }: { exerciseId: string; prompt: string; options: string[]; correct?: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const [result, setResult] = useState<null | { score: number }>(null);
  const [loading, setLoading] = useState(false);
  const onSubmit = async () => {
    if (!sel) return;
    setLoading(true);
    try {
      const res = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exercise_id: exerciseId, answer: sel }) });
      const data = await res.json();
      setResult({ score: data.score ?? 0 });
    } finally { setLoading(false); }
  };
  return (
    <div className="card">
      <p><strong>{prompt}</strong></p>
      <div className="grid">
        {options.map(o => (
          <label key={o} className="card" style={{cursor:'pointer'}}>
            <input type="radio" name="opt" value={o} checked={sel===o} onChange={()=>setSel(o)} /> {o}
          </label>
        ))}
      </div>
      <div style={{marginTop: 8}}>
        <button className="btn" onClick={onSubmit} disabled={!sel || loading}>回答を送信</button>
        {result && <span style={{marginLeft: 8}}>{result.score ? '✅ 正解' : '❌ 不正解'}</span>}
      </div>
    </div>
  );
}

'use client';
import { useState } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const supabase = createBrowserClient();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/library` } });
    if (error) setErr(error.message);
    else setSent(true);
  };

  return (
    <div className="card">
      <h2>Sign in</h2>
      {sent ? (
        <p>確認メールを送信しました。メールのリンクから続行してください。</p>
      ) : (
        <form onSubmit={onSubmit} className="row" style={{flexDirection:'column', alignItems:'start', gap: 8}}>
          <input required type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} style={{padding:8, borderRadius:8, border:'1px solid #5554', width:300}} />
          <button className="btn" type="submit">Magic Link を送る</button>
        </form>
      )}
      {err && <p style={{color:'tomato'}}>{err}</p>}
    </div>
  );
}

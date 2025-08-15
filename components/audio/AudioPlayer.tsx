'use client';
import { useEffect, useRef, useState } from 'react';

export type Track = { src: string; kind?: string; srclang?: string; label?: string; default?: boolean };

export default function AudioPlayer({ src, startAt = 0, onTime, tracks = [] }: { src: string; startAt?: number; onTime?: (sec: number)=>void; tracks?: Track[] }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onLoaded = () => {
      setReady(true);
      try { if (startAt > 0) el.currentTime = startAt; } catch {}
    };
    const onTick = () => { if (onTime) onTime(el.currentTime || 0); };
    el.addEventListener('loadedmetadata', onLoaded);
    const id = setInterval(onTick, 5000);
    return () => {
      el.removeEventListener('loadedmetadata', onLoaded);
      clearInterval(id);
    };
  }, [startAt, onTime]);
  return (
    <div>
      <audio ref={ref} controls src={src} style={{width:'100%'}}>
        {tracks.map((t, i) => (
          <track key={i} src={t.src} kind={t.kind} srcLang={t.srclang} label={t.label} default={t.default} />
        ))}
      </audio>
      {!ready && <p className="muted">Loading audio…</p>}
    </div>
  );
}

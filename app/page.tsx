export default function Page() {
  return (
    <section className="card">
      <h1>英語学習アプリ（MVP）</h1>
      <p className="muted">音源の再生、問題回答、PDF/画像の閲覧にフォーカス。</p>
      <div style={{marginTop:12}}>
        <a className="btn" href="/library">Go to Library</a>
      </div>
    </section>
  );
}

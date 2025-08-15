import './globals.css';
export const metadata = { title: 'English Learning MVP', description: 'Audio + files + exercises' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="container">
          <header className="row" style={{justifyContent:'space-between'}}>
            <a href="/" className="row"><strong>English MVP</strong></a>
            <nav className="row" style={{gap: 8}}>
              <a className="btn" href="/library">Library</a>
              <a className="btn" href="/sign-in">Sign in</a>
            </nav>
          </header>
          <main style={{marginTop: 24}}>{children}</main>
        </div>
      </body>
    </html>
  );
}

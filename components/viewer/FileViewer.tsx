'use client';
export default function FileViewer({ url }: { url: string }) {
  const isPdf = url.toLowerCase().endsWith('.pdf');
  if (isPdf) {
    return <object data={url} type="application/pdf" width="100%" height="600px">PDFを表示できません</object>;
  }
  return <img src={url} alt="attachment" style={{maxWidth:'100%', borderRadius:12}} />;
}

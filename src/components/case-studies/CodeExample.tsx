export default function CodeExample({ title, language, code, note }: { title: string; language: string; code: string; note: string }) {
  return <figure className="code-example"><figcaption><span>{title}</span><span>{language} · source excerpt</span></figcaption><pre tabIndex={0}><code>{code}</code></pre><p>{note}</p></figure>
}

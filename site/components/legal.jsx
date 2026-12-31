import { paragraphs, pdfHref } from '../lib/site.js';
import { Shell } from './blocks.jsx';

// A single short line on its own is a heading; everything else is a paragraph. Plain text only, never HTML.
const isHeading = (lines) => lines.length === 1 && lines[0].length <= 80 && !/[.!?:;,]$/.test(lines[0]);

export function Legal({ doc }) {
  const pdf = pdfHref(doc.file);
  return (
    <Shell current={doc.slug}>
      <section className="legal">
        <div className="prose">
          <h1>{doc.title}</h1>
          {paragraphs(doc.text).map((lines, i) =>
            isHeading(lines) ? <h2 key={i}>{lines[0]}</h2> : <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}{l}</span>)}</p>,
          )}
          {pdf && <p><a href={pdf}>{doc.title} as PDF</a></p>}
        </div>
      </section>
    </Shell>
  );
}

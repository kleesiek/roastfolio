import { href } from '../lib/site.js';
import { Shell } from '../components/blocks.jsx';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Shell>
      <section className="legal">
        <div className="prose">
          <h1>Page not found</h1>
          <p>This page does not exist, or not any more.</p>
          <p><a href={href('/')}>Back to the start page</a></p>
        </div>
      </section>
    </Shell>
  );
}

// Block data shapes and the rules every component keeps. An empty optional field renders no element.
// Editable text gets {...edit(path, kind)}, fixed text gets nothing. Business facts use <Fact />. Every block's outer
// element carries its id: site.css and inner links find it there.
import { settings, pages, href, pagePath, paragraphs, image, base, preview, edit, has, topFacts, documents } from '../lib/site.js';
import { Fact, Mark } from './fact.jsx';
import { Mail, Band, Brew, Steam, Ruler, HomeScreen, Kit, Tapped } from './drawings.jsx';

// The header picture that was taken apart for the moving first screen. Another picture is shown as it is.
const BREW = 'dd50f046-bdac-4e98-8019-a75767532f81';

// An e-mail address inside a text becomes a link, written so that simple spam robots cannot read it.
const EMAIL = /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/;
const withMail = (line) => line.split(EMAIL).map((part, k) => (k % 2 ? <Mail key={k} address={part} /> : part));

export function Text({ text, className, at }) {
  const ps = paragraphs(text);
  if (!ps.length && !(at && has(text))) return null;
  return (
    <div className={className} {...(at ? edit(at, 'multiline') : {})}>
      {ps.map((lines, i) => (
        <p key={i}>{lines.map((l, j) => (j ? [<br key={j} />, withMail(l)] : withMail(l)))}</p>
      ))}
    </div>
  );
}

export function Img({ img: r, sizes = '100vw', eager, className, at }) {
  const i = image(r);
  if (!i) return null;
  return (
    <img
      {...edit(at, 'image')}
      src={i.src}
      srcSet={i.srcSet}
      sizes={sizes}
      width={i.width}
      height={i.height}
      alt={i.alt}
      className={className}
      style={i.position ? { objectPosition: i.position } : undefined}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

// „Coming soon“ is the optional accent line: it stands under the text. The button appears once there is a link.
function Hero({ id, d, h1, at }) {
  const H = h1 ? 'h1' : 'h2';
  const picture = image(d.image);
  const photo = picture && <Img img={d.image} eager={h1} at={`${at}.image`} sizes={id === 'start' ? '(max-width: 640px) 230vw, 100vw' : '(max-width: 640px) 100vw, 560px'} />;
  return (
    <section className={`hero ${picture ? 'with-picture' : 'plain'}`} id={id}>
      <div className="words">
        <H {...edit(`${at}.title`)}>{d.title}</H>
        <Text text={d.text} at={`${at}.text`} />
        {has(d.accent) && <p className="soon" data-app={settings.name} style={{ '--icon': `url(${base}/app-icon.png)` }} {...edit(`${at}.accent`)}>{d.accent}</p>}
        {d.button?.label && d.button?.href && <p><a className="button" href={href(d.button.href)} {...edit(`${at}.button`, 'link')}>{d.button.label}</a></p>}
      </div>
      {picture ? (
        <div className="picture">
          {id === 'kostenlos' && <Steam />}
          {id === 'start' && d.image.asset === BREW ? <Brew>{photo}</Brew> : photo}
        </div>
      ) : <Ruler />}
    </section>
  );
}

// Text blocks that show the business's e-mail address under their text.
const MAIL_BELOW = ['kontakt', 'verantwortlich'];

// `bare`: the heading is shown by the step that follows (see TextImage).
function TextBlock({ id, d, at, bare }) {
  const email = MAIL_BELOW.includes(id) && topFacts.email;
  return (
    <section className="text" id={id}>
      {!bare && has(d.title) && <h2 {...edit(`${at}.title`)}>{d.title}</h2>}
      <div className="body">
        <Text text={d.body} at={`${at}.body`} />
        {email && <p><Mail address={email} at="settings.impressum.email" /></p>}
      </div>
    </section>
  );
}

function ImageBlock({ id, d, at }) {
  return (
    <figure className="image" id={id}>
      <Img img={d.image} at={`${at}.image`} />
      {has(d.caption) && <figcaption {...edit(`${at}.caption`)}>{d.caption}</figcaption>}
    </figure>
  );
}

// The app's screens in their iPhone frame (980 x 2000) are cut along the frame's outline; other pictures stay whole.
function TextImage({ id, d, at, lead }) {
  const i = image(d.image);
  const phone = i && i.width === 980 && i.height === 2000;
  const words = (
    <div className="words">
      {has(d.title) && <h2 {...edit(`${at}.title`)}>{d.title}</h2>}
      <Text text={d.body} at={`${at}.body`} />
    </div>
  );
  const screen = <Img img={d.image} at={`${at}.image`} className={phone ? 'phone' : 'photo'} sizes="(max-width: 640px) 70vw, 320px" />;
  const shape = `text-image ${d.image_side === 'left' ? 'image-left' : 'image-right'}`;
  // The first screen of the app is opened from the home screen while the page is scrolled.
  if (id === 'regal' && i)
    return (
      <section className={shape} id={id}>
        <div className="stage">
          {has(lead?.title) && <h2 className="lead" {...edit(`${lead.at}.title`)}>{lead.title}</h2>}
          <span className="launch">{screen}<HomeScreen app={image(d.image)?.src} /></span>
          {words}
        </div>
      </section>
    );
  // The rating holds still while the next part comes up over it like a sheet in the app: see .scene in site.css.
  if (id === 'geschmack')
    return (
      <section className={`${shape} scene`} id={id}>
        <div className="pin">
          {words}
          <Tapped>{screen}</Tapped>
        </div>
      </section>
    );
  return (
    <section className={shape} id={id}>
      <Band id={id} />
      {words}
      {screen}
    </section>
  );
}

function Gallery({ id, d, at }) {
  // `i` is the place in content.json, also when a broken picture before it is left out.
  const imgs = (d.images || []).map((r, i) => [r, i]).filter(([r]) => image(r));
  if (!imgs.length) return null;
  return (
    <section className="gallery" id={id}>
      {has(d.title) && <h2 {...edit(`${at}.title`)}>{d.title}</h2>}
      <ul>{imgs.map(([r, i]) => <li key={i}><Img img={r} at={`${at}.images.${i}`} /></li>)}</ul>
    </section>
  );
}

// News or blog: the one block whose entries can be added and removed.
function Posts({ id, d, at }) {
  const entries = d.entries || [];
  if (!d.title && !entries.length && !preview) return null;
  const Entry = has(d.title) ? 'h3' : 'h2';
  return (
    <section className="posts" id={id} {...(preview ? { 'data-edit-collection': `${at}.entries` } : {})}>
      {has(d.title) && <h2 {...edit(`${at}.title`)}>{d.title}</h2>}
      {id === 'mehr' && <Kit />}
      {entries.map((e, i) => (
        <article key={i}>
          <Entry {...edit(`${at}.entries.${i}.title`)}>{e.title}</Entry>
          {(e.date || preview) && <p {...edit(`${at}.entries.${i}.date`)}>{e.date}</p>}
          <Img img={e.image} at={`${at}.entries.${i}.image`} />
          {preview && !e.text ? <div {...edit(`${at}.entries.${i}.text`, 'multiline')} /> : <Text text={e.text} at={`${at}.entries.${i}.text`} />}
        </article>
      ))}
    </section>
  );
}

// A contact block says which facts it shows by having the key; the value stays empty.
function ContactLines({ d }) {
  const show = (key, value) => key in d && Boolean(d[key] || value);
  const address = show('address', topFacts.street);
  const phone = show('phone', topFacts.phone);
  const email = show('email', topFacts.email);
  if (!address && !phone && !email) return null;
  return (
    <address>
      {address && (d.address ? <Text text={d.address} /> : <p><Fact is="address" /></p>)}
      {phone && <p>Phone: {d.phone ? <a href={`tel:${d.phone.replace(/[^0-9+]/g, '')}`}>{d.phone}</a> : <Fact is="phone" />}</p>}
      {email && <p>Email: {d.email ? <a href={`mailto:${d.email}`}>{d.email}</a> : <Fact is="email" />}</p>}
    </address>
  );
}

function Contact({ id, d, at }) {
  return (
    <section className="contact" id={id}>
      {has(d.title) && <h2 {...edit(`${at}.title`)}>{d.title}</h2>}
      <Text text={d.text} at={`${at}.text`} />
      <ContactLines d={d} />
      <Fact is="hours" />
    </section>
  );
}

const TYPES = { hero: Hero, text: TextBlock, image: ImageBlock, text_image: TextImage, gallery: Gallery, contact: Contact, posts: Posts };

// The first block is the page's h1 when it is a hero; otherwise the page title is.
export function Blocks({ page }) {
  const pi = pages.indexOf(page);
  const blocks = page.blocks || [];
  const heroFirst = blocks[0]?.type === 'hero';
  return (
    <>
      {/* The page title is also the menu label, so it is not editable on the page. */}
      {!heroFirst && <header className="page-head"><h1>{page.title}</h1></header>}
      {blocks.map((b, i) => {
        const C = TYPES[b.type];
        const before = blocks[i - 1];
        const lead = b.id === 'regal' && before?.id === 'innen' ? { title: before.data?.title, at: `pages.${pi}.blocks.${i - 1}.data` } : null;
        const bare = b.id === 'innen' && blocks[i + 1]?.id === 'regal';
        return C ? <C key={b.id} id={b.id} d={b.data || {}} h1={heroFirst && i === 0} at={`pages.${pi}.blocks.${i}.data`} lead={lead} bare={bare} /> : null;
      })}
    </>
  );
}

// The website is in English only; the owner took the German Impressum and Datenschutz pages out. The menu has every page;
// Privacy and Legal stand in the footer too.
const IN_FOOTER = ['privacy', 'legal'];
export function Shell({ current, children }) {
  const link = (p) => <li key={p.slug}><a href={href(pagePath(p.slug))} aria-current={p.slug === current ? 'page' : undefined}>{p.title}</a></li>;
  const nav = pages.filter((p) => p.slug).map(link);
  const legal = pages.filter((p) => IN_FOOTER.includes(p.slug)).map(link);
  const owner = settings.impressum?.name;
  return (
    <>
      <a className="skip" href="#inhalt">Skip to content</a>
      <header className={current === '' ? 'top on-roast' : 'top'}>
        <a className="brand" href={href('/')}>
          <img src={`${base}/logo-cup.png`} alt="Roastfolio logo" width="227" height="192" />
          <span {...edit('settings.name')}>{settings.name}</span>
        </a>
        {nav.length > 0 && <nav aria-label="Main menu"><ul>{nav}</ul></nav>}
      </header>
      {settings.notice && <p className="notice" {...edit('settings.notice')}>{settings.notice}</p>}
      <main id="inhalt" tabIndex={-1} {...(preview ? { 'data-edit-page': current } : {})}>{children}</main>
      <footer className="foot">
        <p className="to-top">
          <a href="#top">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            <span>Back to top</span>
          </a>
        </p>
        {owner && <p className="copy">© 2026 <Mark at="settings.impressum.name">{owner}</Mark></p>}
        <nav aria-label="Contact and legal">
          <ul>
            {pages.some((p) => p.slug === 'help') && <li><a href={href('/help')}>Contact</a></li>}
            {legal}
            {documents.map((d) => (
              <li key={d.slug}><a href={href(`/${d.slug}`)} aria-current={current === d.slug ? 'page' : undefined}>{d.title}</a></li>
            ))}
          </ul>
        </nav>
      </footer>
    </>
  );
}

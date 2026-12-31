// Business facts: stored once in `settings`, shown anywhere with <Fact is="…" />.
// Never copy a fact into a component or a text. Names: name, address, street, zip, city, phone, email, hours, notice.
// An empty fact renders nothing; a misspelt name stops the build.
import { settings, marked, edit, openingHours } from '../lib/site.js';

// Text that sits between other text: wrapped in a span only where markers show, so live HTML stays as it was.
export const Mark = ({ at, children }) => (marked ? <span {...edit(at)}>{children}</span> : children);

const im = settings.impressum || {};
const top = (key) => im[key] && <Mark at={`settings.impressum.${key}`}>{im[key]}</Mark>;

// Opening hours.
function Hours() {
  const rows = openingHours();
  if (!rows.length) return null;
  return (
    <div className="hours" {...edit('settings.hours', 'facts')}>
      <p><strong>Opening hours</strong></p>
      <dl>
        {rows.map((r) => (
          <div key={r.days}><dt>{r.days}</dt><dd>{r.time}</dd></div>
        ))}
      </dl>
    </div>
  );
}

const FACTS = {
  name: () => settings.name && <Mark at="settings.name">{settings.name}</Mark>,
  street: () => top('street'),
  zip: () => top('zip'),
  city: () => top('city'),
  address: () =>
    (im.street || im.zip) && (
      <>
        {top('street')}
        {im.zip && <>{im.street && <br />}{top('zip')} {top('city')}</>}
      </>
    ),
  phone: () => im.phone && <a href={`tel:${im.phone.replace(/[^0-9+]/g, '')}`} {...edit('settings.impressum.phone')}>{im.phone}</a>,
  email: () => im.email && <a href={`mailto:${im.email}`} {...edit('settings.impressum.email')}>{im.email}</a>,
  hours: () => <Hours />,
  notice: () => settings.notice && <Mark at="settings.notice">{settings.notice}</Mark>,
};

export function Fact({ is }) {
  if (!FACTS[is]) throw new Error(`<Fact is="${is}">: unknown fact, use one of ${Object.keys(FACTS).join(', ')}`);
  return FACTS[is]() || null;
}

// Text that sits between other text: wrapped in a span only where markers show, so live HTML stays as it was.
import { marked, edit } from '../lib/site.js';

export const Mark = ({ at, children }) => (marked ? <span {...edit(at)}>{children}</span> : children);

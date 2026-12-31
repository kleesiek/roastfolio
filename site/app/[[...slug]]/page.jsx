import { notFound } from 'next/navigation';
import { pages, pageMeta, documents } from '../../lib/site.js';
import { Legal } from '../../components/legal.jsx';
import { Blocks, Shell } from '../../components/blocks.jsx';

export const dynamicParams = false;

export function generateStaticParams() {
  return [...pages, ...documents].map((p) => ({ slug: p.slug ? [p.slug] : [] }));
}

const path = async (params) => ((await params).slug || []).join('/');
const find = async (params) => {
  const at = await path(params);
  return pages.find((p) => p.slug === at);
};
const findDocument = async (params) => {
  const at = await path(params);
  return documents.find((d) => d.slug === at);
};

export async function generateMetadata({ params }) {
  const page = await find(params);
  if (page) {
    // The start page's title is the whole search result title; elsewhere the page's headline names it.
    if (!page.slug) return { ...pageMeta('', page.description), title: page.title };
    const head = page.blocks?.[0]?.type === 'hero' ? page.blocks[0].data.title : page.title;
    return pageMeta(head, page.description);
  }
  const doc = await findDocument(params);
  return doc ? pageMeta(doc.title, `${doc.title}`) : {};
}

export default async function Page({ params }) {
  const page = await find(params);
  if (!page) {
    const doc = await findDocument(params);
    if (!doc) notFound();
    return <Legal doc={doc} />;
  }
  return (
    <Shell current={page.slug}>
      <Blocks page={page} />
    </Shell>
  );
}

import { applyBranding } from '../../lib/branding';
import { isRetired, isUnsafeSlug, listSlugs, readPage } from '../../lib/snapshot';

export const dynamic = 'force-static';

const notFound = () => new Response('Page not found', { status: 404 });

export const generateStaticParams = listSlugs;

export async function GET(_request, { params }) {
  const { slug = [] } = await params;
  if (isRetired(slug) || isUnsafeSlug(slug)) return notFound();

  try {
    const html = applyBranding(await readPage(slug));
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return notFound();
    throw error;
  }
}

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const cmsRoot = join(process.cwd(), 'cms');

// Framer asks for parts of a data file with ?range=0-99,200-299 (inclusive)
// and expects those bytes joined together with status 200.
export async function GET(request, { params }) {
  const { path } = await params;
  const unsafe = path.some((segment) => /[\\/\0]/.test(segment) || segment === '..');
  if (unsafe) return new Response('Not found', { status: 404 });

  let data;
  try {
    data = await readFile(join(cmsRoot, ...path));
  } catch {
    return new Response('Not found', { status: 404 });
  }

  const range = new URL(request.url).searchParams.get('range');
  if (range) {
    data = Buffer.concat(range.split(',').map((part) => {
      const [from, to] = part.split('-').map(Number);
      return data.subarray(from, to + 1);
    }));
  }

  return new Response(data, {
    headers: { 'Content-Type': 'application/octet-stream' },
  });
}

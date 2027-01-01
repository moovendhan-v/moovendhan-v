import { llms } from '@/lib/facts';

export const dynamic = 'force-static';

/** Who this is, in plain text, for AI tools. */
export const GET = () => new Response(llms, { headers: { 'content-type': 'text/plain; charset=utf-8' } });

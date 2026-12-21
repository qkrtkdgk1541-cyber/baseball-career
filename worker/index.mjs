const encoder = new TextEncoder();

export async function visitNetwork(request, env) {
  const headers = { 'cache-control': 'private, no-store' };
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { ...headers, allow: 'GET' } });
  }
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return new Response(null, { status: 403, headers });
  }
  const ip = request.headers.get('cf-connecting-ip');
  if (!ip || !env.VISIT_NETWORK_SECRET) return new Response(null, { status: 503, headers });

  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(env.VISIT_NETWORK_SECRET),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const signed = await crypto.subtle.sign('HMAC', key, encoder.encode('baseball-visit-v1:' + ip));
  const id = Array.from(new Uint8Array(signed), byte => byte.toString(16).padStart(2, '0')).join('');
  return Response.json({ id }, { headers });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/visit-network') {
      return visitNetwork(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};

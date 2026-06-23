import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { url, token } = await req.json();
    if (!url) return Response.json({ error: 'url is required' }, { status: 400 });

    const res = await fetch(url, {
      method: 'GET',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(6000),
    });

    return Response.json({ ok: res.ok, status: res.status, statusText: res.statusText });
  } catch (error) {
    return Response.json({ ok: false, error: error.message }, { status: 200 });
  }
});
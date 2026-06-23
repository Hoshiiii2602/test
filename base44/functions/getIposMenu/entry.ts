import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { pos_id } = await req.json();
    if (!pos_id) return Response.json({ error: 'pos_id is required' }, { status: 400 });

    // Load config từ DB
    const configs = await base44.asServiceRole.entities.VendingApiConfig.filter({ singleton_key: 'main' });
    const config = configs[0];
    if (!config?.ipos_gateway_url || !config?.ipos_access_token) {
      return Response.json({ error: 'Chưa cấu hình iPOS Gateway URL hoặc Access Token' }, { status: 400 });
    }

    // Gọi iPOS API để lấy menu theo pos_id
    const url = `${config.ipos_gateway_url.replace(/\/$/, '')}/api/menu?pos_id=${encodeURIComponent(pos_id)}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${config.ipos_access_token}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    });

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    return Response.json({ ok: res.ok, status: res.status, data });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
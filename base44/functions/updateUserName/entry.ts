import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { full_name } = await req.json();
    if (!full_name || !full_name.trim()) {
      return Response.json({ error: 'Tên không được để trống' }, { status: 400 });
    }

    await base44.asServiceRole.entities.User.update(user.id, { full_name: full_name.trim() });
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
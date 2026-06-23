import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const allowedRoles = ['staff', 'store_manager', 'manager', 'admin'];
    if (!allowedRoles.includes(user.role)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { qr_value } = await req.json();
    if (!qr_value) return Response.json({ error: 'Missing qr_value' }, { status: 400 });

    const trimmed = qr_value.trim();
    // Support formats: "SAYNAMA:{id}", "SAYNAMA-USER-{id}", or raw id
    let userId;
    if (trimmed.startsWith('SAYNAMA:')) {
      userId = trimmed.slice('SAYNAMA:'.length).trim();
    } else {
      const match = trimmed.match(/^SAYNAMA-USER-(.+)$/) || trimmed.match(/^([a-zA-Z0-9_-]+)$/);
      if (!match) return Response.json({ error: 'invalid_qr' }, { status: 400 });
      userId = match[1].trim();
    }
    if (!userId) return Response.json({ error: 'invalid_qr' }, { status: 400 });

    const allUsers = await base44.asServiceRole.entities.User.list();
    const customer = allUsers.find(u => u.id === userId);
    if (!customer) return Response.json({ error: 'user_not_found' }, { status: 404 });

    const [pickupOrders, personalOrders, giftOrders] = await Promise.all([
      base44.asServiceRole.entities.PickupOrder.filter({ customer_id: userId }),
      base44.asServiceRole.entities.Order.filter({ customer_id: userId }),
      base44.asServiceRole.entities.GiftOrder.filter({ sender_id: userId }),
    ]);

    const sortByDate = arr => [...arr].sort((a, b) => new Date(b.created_date || 0) - new Date(a.created_date || 0));

    return Response.json({
      customer,
      pickupOrders: sortByDate(pickupOrders),
      personalOrders: sortByDate(personalOrders),
      giftOrders: sortByDate(giftOrders),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
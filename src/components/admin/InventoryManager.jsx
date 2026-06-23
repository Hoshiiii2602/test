import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Minus, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function InventoryManager({ me }) {
  const [stockEdits, setStockEdits] = useState({});
  const [saving, setSaving] = useState({});

  const { data: products = [], refetch } = useQuery({
    queryKey: ['inventory-products'],
    queryFn: () => base44.entities.Product.list(),
  });

  const getStock = (p) => stockEdits[p.id] !== undefined ? stockEdits[p.id] : (p.stock ?? 999);

  const adjust = (p, delta) => {
    const cur = getStock(p);
    const next = Math.max(0, cur + delta);
    setStockEdits(prev => ({ ...prev, [p.id]: next }));
  };

  const setDirect = (p, val) => {
    const n = parseInt(val);
    setStockEdits(prev => ({ ...prev, [p.id]: isNaN(n) ? 0 : Math.max(0, n) }));
  };

  const saveStock = async (p) => {
    const newStock = getStock(p);
    const newStatus = newStock === 0 ? 'out_of_stock' : (p.status === 'out_of_stock' ? 'active' : p.status);
    setSaving(prev => ({ ...prev, [p.id]: true }));
    try {
      await base44.entities.Product.update(p.id, { stock: newStock, status: newStatus });
      // Log activity
      await base44.entities.ActivityLog.create({
        actor_id: me?.id,
        actor_name: me?.full_name || me?.email || 'Unknown',
        actor_role: me?.role,
        action: 'update',
        entity_type: 'Product',
        entity_id: p.id,
        entity_name: p.name,
        description: `Cập nhật tồn kho "${p.name}": ${p.stock ?? 999} → ${newStock}`,
        old_value: String(p.stock ?? 999),
        new_value: String(newStock),
      });
      toast.success(`Đã cập nhật tồn kho "${p.name}"`);
      setStockEdits(prev => { const n = { ...prev }; delete n[p.id]; return n; });
      refetch();
    } catch {
      toast.error('Lỗi khi lưu tồn kho');
    } finally {
      setSaving(prev => ({ ...prev, [p.id]: false }));
    }
  };

  const saveAll = async () => {
    const ids = Object.keys(stockEdits);
    if (!ids.length) { toast.info('Không có thay đổi nào'); return; }
    for (const id of ids) {
      const p = products.find(x => x.id === id);
      if (p) await saveStock(p);
    }
  };

  const hasEdits = Object.keys(stockEdits).length > 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">{products.length} sản phẩm</p>
        {hasEdits && (
          <Button size="sm" onClick={saveAll} style={{ background: '#2E9E9A', color: '#fff' }} className="rounded-xl">
            <Save className="w-3.5 h-3.5 mr-1" /> Lưu tất cả
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {products.map(p => {
          const stock = getStock(p);
          const changed = stockEdits[p.id] !== undefined;
          const outOfStock = stock === 0;
          return (
            <div key={p.id} className="bg-white rounded-xl border border-[#EDD9C0] p-3 flex items-center gap-3">
              {/* Thumbnail */}
              <div style={{ width: 48, height: 48, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: '#F5E6D0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {p.thumbnail_url || p.image_url
                  ? <img src={p.thumbnail_url || p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 20 }}>🍫</span>
                }
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate text-[#3D1C02]">{p.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${outOfStock ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                    {outOfStock ? '🔴 Hết hàng' : '🟢 Còn hàng'}
                  </span>
                  {changed && <span className="text-[10px] text-orange-500 font-semibold">• Chưa lưu</span>}
                </div>
              </div>

              {/* Stock controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => adjust(p, -1)}
                  className="w-7 h-7 rounded-lg border border-[#EDD9C0] flex items-center justify-center hover:bg-red-50"
                >
                  <Minus className="w-3 h-3 text-[#3D1C02]" />
                </button>
                <Input
                  type="number"
                  value={stock}
                  onChange={e => setDirect(p, e.target.value)}
                  className="w-14 text-center rounded-lg font-bold text-sm h-7 px-1"
                  style={{ border: changed ? '1.5px solid #F59E0B' : undefined }}
                />
                <button
                  onClick={() => adjust(p, 1)}
                  className="w-7 h-7 rounded-lg border border-[#EDD9C0] flex items-center justify-center hover:bg-green-50"
                >
                  <Plus className="w-3 h-3 text-[#3D1C02]" />
                </button>
                {changed && (
                  <button
                    onClick={() => saveStock(p)}
                    disabled={saving[p.id]}
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ background: '#2E9E9A' }}
                  >
                    {saving[p.id]
                      ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      : <Save className="w-3 h-3 text-white" />
                    }
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
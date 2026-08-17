'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/data';
import { toast } from '@/components/site/toast-provider';
import { Search, Eye, X, Printer, AlertTriangle } from 'lucide-react';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
const STATUS_LABELS: Record<string, string> = {
  pending: 'অর্ডার গৃহীত', confirmed: 'কনফার্মড', processing: 'প্রসেসিং', packed: 'প্যাকড',
  shipped: 'শিপড', delivered: 'ডেলিভারড', cancelled: 'বাতিল', returned: 'ফেরত',
};

const SOURCE_FILTERS = ['all', 'website', 'facebook', 'instagram', 'google', 'tiktok'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');

  const [duplicateOrders, setDuplicateOrders] = useState<Record<string, any[]>>({});

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = async () => {
    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
    const { data } = await query;
    setOrders(data || []);
    // Detect duplicates: same phone within 24h
    const dupMap: Record<string, any[]> = {};
    (data || []).forEach((o) => {
      const key = o.customer_phone;
      if (!dupMap[key]) dupMap[key] = [];
      dupMap[key].push(o);
    });
    Object.keys(dupMap).forEach((key) => {
      if (dupMap[key].length < 2) delete dupMap[key];
      else {
        dupMap[key] = dupMap[key].filter((o, i, arr) => {
          if (i === 0) return false;
          const prev = arr[i - 1];
          return Math.abs(new Date(o.created_at).getTime() - new Date(prev.created_at).getTime()) < 24 * 60 * 60 * 1000;
        });
        if (dupMap[key].length === 0) delete dupMap[key];
      }
    });
    setDuplicateOrders(dupMap);
    setLoading(false);
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (sourceFilter !== 'all' && o.order_source !== sourceFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return o.order_number.toLowerCase().includes(s) ||
        o.customer_name.toLowerCase().includes(s) ||
        o.customer_phone.includes(s);
    }
    return true;
  });

  const openOrder = async (order: any) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setNote('');
    const { data } = await supabase.from('order_items').select('*').eq('order_id', order.id);
    setOrderItems(data || []);
  };

  const updateStatus = async () => {
    if (!selectedOrder) return;
    await supabase.from('orders').update({ status: newStatus, internal_notes: note || selectedOrder.internal_notes }).eq('id', selectedOrder.id);
    if (newStatus !== selectedOrder.status) {
      await supabase.from('order_status_history').insert({ order_id: selectedOrder.id, status: newStatus, note });
    }
    toast('আপডেট সফল হয়েছে');
    setSelectedOrder(null);
    loadOrders();
  };

  const [printMode, setPrintMode] = useState<'invoice' | 'packing'>('invoice');

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">অর্ডার ম্যানেজমেন্ট</h1>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="অর্ডার নং, নাম, ফোন..." className="input-bangla pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-input px-3 py-3 text-sm">
          <option value="all">সকল স্ট্যাটাস</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="rounded-lg border border-input px-3 py-3 text-sm">
          {SOURCE_FILTERS.map((s) => <option key={s} value={s}>{s === 'all' ? 'সকল সোর্স' : s}</option>)}
        </select>
      </div>

      {/* Orders table */}
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-secondary" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="p-3">অর্ডার নং</th>
                <th className="p-3">কাস্টমার</th>
                <th className="p-3">ফোন</th>
                <th className="p-3">সোর্স</th>
                <th className="p-3">মোট</th>
                <th className="p-3">স্ট্যাটাস</th>
                <th className="p-3">তারিখ</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-b border-border/50 hover:bg-secondary/20">
                  <td className="p-3 font-medium">
                    {o.order_number}
                    {duplicateOrders[o.customer_phone]?.find((d) => d.id === o.id) && (
                      <span className="ml-1 inline-flex items-center gap-0.5 text-xs text-orange-600" title="সম্ভাব্য ডুপ্লিকেট অর্ডার"><AlertTriangle className="h-3 w-3" /></span>
                    )}
                  </td>
                  <td className="p-3">{o.customer_name}</td>
                  <td className="p-3">{o.customer_phone}</td>
                  <td className="p-3">{o.order_source}</td>
                  <td className="p-3 font-bold">{formatPrice(o.grand_total)}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${
                      o.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      o.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>{STATUS_LABELS[o.status] || o.status}</span>
                  </td>
                  <td className="p-3 text-muted-foreground">{new Date(o.created_at).toLocaleDateString('bn-BD')}</td>
                  <td className="p-3">
                    <button onClick={() => openOrder(o)} className="rounded-lg p-1.5 hover:bg-secondary">
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="p-8 text-center text-muted-foreground">কোন অর্ডার পাওয়া যায়নি</p>}
        </div>
      )}

      {/* Order detail modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedOrder(null)} />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-background p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">অর্ডার: {selectedOrder.order_number}</h2>
              <button onClick={() => setSelectedOrder(null)}><X className="h-6 w-6" /></button>
            </div>

            <div className="mb-4 flex gap-2">
              <button onClick={() => window.print()} className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary">
                <Printer className="h-4 w-4" /> ইনভয়েস
              </button>
              <button onClick={() => { setPrintMode('packing'); window.print(); }} className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary">
                <Printer className="h-4 w-4" /> প্যাকিং স্লিপ
              </button>
            </div>

            {duplicateOrders[selectedOrder.customer_phone]?.find((d) => d.id === selectedOrder.id) && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-orange-300 bg-orange-50 p-3 text-sm text-orange-700">
                <AlertTriangle className="h-4 w-4" /> সম্ভাব্য ডুপ্লিকেট অর্ডার — একই ফোন নম্বরে সাম্প্রতিক সময়ে আরও অর্ডার রয়েছে।
              </div>
            )}

            <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-muted-foreground">কাস্টমার: </span>{selectedOrder.customer_name}</div>
              <div><span className="text-muted-foreground">ফোন: </span>{selectedOrder.customer_phone}</div>
              <div><span className="text-muted-foreground">সোর্স: </span>{selectedOrder.order_source}</div>
              <div><span className="text-muted-foreground">তারিখ: </span>{new Date(selectedOrder.created_at).toLocaleDateString('bn-BD')}</div>
              <div className="col-span-2"><span className="text-muted-foreground">ঠিকানা: </span>{selectedOrder.delivery_address}</div>
              <div><span className="text-muted-foreground">এলাকা: </span>{selectedOrder.delivery_zone_name}</div>
              {selectedOrder.utm_campaign && <div><span className="text-muted-foreground">ক্যাম্পেইন: </span>{selectedOrder.utm_campaign}</div>}
            </div>

            <div className="mb-4">
              <h3 className="mb-2 font-semibold">আইটেম</h3>
              <div className="space-y-2">
                {orderItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg bg-secondary/20 p-3 text-sm">
                    <div>
                      <p className="font-medium">{item.product_name} {item.is_free_gift && <span className="ml-1 rounded bg-green-100 px-1.5 py-0.5 text-xs text-green-700">FREE</span>}</p>
                      {item.variant_name && <p className="text-xs text-muted-foreground">ভেরিয়েন্ট: {item.variant_name}</p>}
                      {item.bundle_name && <p className="text-xs text-primary">{item.bundle_name}</p>}
                      <p className="text-muted-foreground">{item.quantity} × {item.is_free_gift ? 'FREE' : formatPrice(item.unit_price)}</p>
                    </div>
                    <span className="font-bold">{item.is_free_gift ? '৳0' : formatPrice(item.total_price)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">সাবটোটাল</span><span>{formatPrice(selectedOrder.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">ডেলিভারি</span><span>{formatPrice(selectedOrder.delivery_charge)}</span></div>
                {selectedOrder.discount > 0 && <div className="flex justify-between"><span className="text-muted-foreground">ছাড়</span><span>-{formatPrice(selectedOrder.discount)}</span></div>}
                <div className="flex justify-between text-base font-bold"><span>মোট</span><span className="text-primary">{formatPrice(selectedOrder.grand_total)}</span></div>
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div>
                <label className="mb-1 block text-sm font-medium">স্ট্যাটাস পরিবর্তন</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input-bangla">
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">নোট</label>
                <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="input-bangla" placeholder="অর্ডার নোট" />
              </div>
              <button onClick={updateStatus} className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90">
                আপডেট করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

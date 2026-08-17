'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Plus, Trash2, X, MessageCircle, Send } from 'lucide-react';
import { toast } from '@/components/site/toast-provider';

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [reply, setReply] = useState('');
  const [replies, setReplies] = useState<any[]>([]);

  useEffect(() => { loadTickets(); }, []);

  const loadTickets = async () => {
    const { data } = await supabase.from('support_tickets').select('*').order('created_at', { ascending: false });
    setTickets(data || []);
    setLoading(false);
  };

  const loadReplies = async (ticketId: string) => {
    const { data } = await supabase.from('support_ticket_replies').select('*').eq('ticket_id', ticketId).order('created_at');
    setReplies(data || []);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('support_tickets').update({ status }).eq('id', id);
    toast('স্ট্যাটাস আপডেট হয়েছে');
    loadTickets();
    if (selectedTicket?.id === id) setSelectedTicket({ ...selectedTicket, status });
  };

  const sendReply = async () => {
    if (!reply || !selectedTicket) return;
    const { data: session } = await supabase.auth.getSession();
    await supabase.from('support_ticket_replies').insert({ ticket_id: selectedTicket.id, reply_by: session.session?.user?.id, reply_by_role: 'admin', message: reply });
    setReply('');
    loadReplies(selectedTicket.id);
    toast('উত্তর পাঠানো হয়েছে');
  };

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-secondary" />;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">সাপোর্ট / অভিযোগ</h1>

      {selectedTicket ? (
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-bold">{selectedTicket.ticket_id}</p>
              <p className="text-sm text-muted-foreground">{selectedTicket.issue_type} — {selectedTicket.product_name || '-'}</p>
              <p className="text-sm text-muted-foreground">অর্ডার: {selectedTicket.order_number || '-'}</p>
              <p className="mt-1 text-sm">{selectedTicket.description}</p>
              {selectedTicket.photo_url && <img src={selectedTicket.photo_url} alt="" className="mt-2 h-32 rounded-lg object-cover" />}
            </div>
            <button onClick={() => setSelectedTicket(null)}><X className="h-5 w-5" /></button>
          </div>

          <div className="mb-4 flex gap-2">
            {['open', 'in_review', 'resolved', 'closed'].map((s) => (
              <button key={s} onClick={() => updateStatus(selectedTicket.id, s)} className={`rounded-lg px-3 py-1.5 text-sm ${selectedTicket.status === s ? 'bg-primary text-primary-foreground' : 'border border-border'}`}>
                {s === 'open' ? 'ওপেন' : s === 'in_review' ? 'রিভিউতে' : s === 'resolved' ? 'সমাধান' : 'বন্ধ'}
              </button>
            ))}
          </div>

          <div className="mb-4 space-y-2 max-h-48 overflow-y-auto rounded-lg bg-secondary/20 p-3">
            {replies.map((r) => (
              <div key={r.id} className={`rounded-lg p-2 text-sm ${r.reply_by_role === 'admin' ? 'bg-primary/10' : 'bg-background'}`}>
                <p className="text-xs text-muted-foreground">{r.reply_by_role === 'admin' ? 'এডমিন' : 'কাস্টমার'} — {new Date(r.created_at).toLocaleString('bn-BD')}</p>
                <p>{r.message}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="উত্তর লিখুন..." className="input-bangla" onKeyDown={(e) => e.key === 'Enter' && sendReply()} />
            <button onClick={sendReply} className="flex items-center gap-1 rounded-xl bg-primary px-4 py-2.5 font-semibold text-primary-foreground"><Send className="h-4 w-4" /></button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="cursor-pointer rounded-2xl border border-border bg-card p-4 hover:shadow-md" onClick={() => { setSelectedTicket(t); loadReplies(t.id); }}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold">{t.ticket_id}</p>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${t.status === 'open' ? 'bg-red-100 text-red-700' : t.status === 'in_review' ? 'bg-amber-100 text-amber-700' : t.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {t.status === 'open' ? 'ওপেন' : t.status === 'in_review' ? 'রিভিউতে' : t.status === 'resolved' ? 'সমাধান' : 'বন্ধ'}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{t.issue_type} — {t.product_name || '-'}</p>
                  <p className="text-xs text-muted-foreground">{t.customer_name || t.user_id || '-'} — {new Date(t.created_at).toLocaleDateString('bn-BD')}</p>
                </div>
                <MessageCircle className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          ))}
          {tickets.length === 0 && <p className="p-8 text-center text-muted-foreground">কোন টিকেট নেই</p>}
        </div>
      )}
    </div>
  );
}

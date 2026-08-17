'use client';

import { useEffect, useState } from 'react';
import { getDeliveryZones } from '@/lib/data';
import { formatPrice } from '@/lib/data';
import type { DeliveryZone } from '@/lib/supabase/types';
import { Truck, MapPin, Clock, Check } from 'lucide-react';

export default function ChargesPage() {
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDeliveryZones().then((z) => {
      setZones(z);
      setLoading(false);
    });
  }, []);

  return (
    <div className="container-custom py-6">
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">ডেলিভারি চার্জ</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Delivery zones table */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-border">
            <table className="w-full">
              <thead>
                <tr className="bg-secondary/30">
                  <th className="px-4 py-3 text-left text-sm font-semibold">ডেলিভারি এলাকা</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">চার্জ</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">সময়</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">COD</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">লোড হচ্ছে...</td></tr>
                ) : zones.length === 0 ? (
                  <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">কোন ডেলিভারি জোন নেই</td></tr>
                ) : (
                  zones.map((zone, idx) => (
                    <tr key={zone.id} className={idx % 2 === 0 ? 'bg-card' : 'bg-secondary/10'}>
                      <td className="px-4 py-3 text-sm font-medium">{zone.zone_name}</td>
                      <td className="px-4 py-3 text-sm font-bold text-primary">{formatPrice(zone.charge)}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{zone.estimated_time}</td>
                      <td className="px-4 py-3 text-sm">
                        {zone.cod_enabled ? (
                          <span className="inline-flex items-center gap-1 text-green-600"><Check className="h-4 w-4" /> হ্যাঁ</span>
                        ) : (
                          <span className="text-destructive">না</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info cards */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <Truck className="mb-3 h-8 w-8 text-primary" />
            <h3 className="font-semibold">সারাদেশে ডেলিভারি</h3>
            <p className="mt-1 text-sm text-muted-foreground">আমরা বাংলাদেশের সব জেলায় ডেলিভারি দিয়ে থাকি।</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <Clock className="mb-3 h-8 w-8 text-primary" />
            <h3 className="font-semibold">ডেলিভারি সময়</h3>
            <p className="mt-1 text-sm text-muted-foreground">ঢাকার ভিতরে ১-২ দিন, ঢাকার বাইরে ২-৫ দিন।</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <MapPin className="mb-3 h-8 w-8 text-primary" />
            <h3 className="font-semibold">ক্যাশ অন ডেলিভারি</h3>
            <p className="mt-1 text-sm text-muted-foreground">পণ্য হাতে পেয়ে টাকা পরিশোধ করুন। সারাদেশে COD সুবিধা।</p>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="mt-8 rounded-2xl border border-border bg-secondary/20 p-6">
        <h2 className="mb-3 font-semibold">গুরুত্বপূর্ণ তথ্য</h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> অর্ডার কনফার্ম হওয়ার পর আমরা আপনার সাথে ফোনে যোগাযোগ করব।</li>
          <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> ডেলিভারি চার্জ পণ্যের সাথে যোগ হবে।</li>
          <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> নির্বাচিত পণ্যে ফ্রি ডেলিভারি প্রযোজ্য হতে পারে।</li>
          <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> কোন প্রশ্ন থাকলে আমাদের সাথে যোগাযোগ করুন।</li>
        </ul>
      </div>
    </div>
  );
}

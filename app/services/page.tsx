'use client';

import { useEffect, useState } from 'react';
import { getServices } from '@/lib/data';
import type { Service } from '@/lib/supabase/types';
import { Sprout, ArrowRight } from 'lucide-react';

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getServices().then((s) => {
      setServices(s);
      setLoading(false);
    });
  }, []);

  return (
    <div className="container-custom py-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">আমাদের সার্ভিসসমূহ</h1>
        <p className="mt-2 text-muted-foreground">গাজি সিড আপনাকে সর্বস্তরে সাহায্য করতে প্রস্তুত</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-secondary" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => (
            <div key={svc.id} className="group rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-lg">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
                <Sprout className="h-7 w-7" />
              </div>
              <h3 className="mb-2 text-lg font-bold">{svc.title}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{svc.short_description}</p>
              {svc.cta_text && (
                <a
                  href={svc.cta_url || '#'}
                  className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  {svc.cta_text}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

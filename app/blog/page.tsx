'use client';

import { useEffect, useState } from 'react';
import { getBlogPosts } from '@/lib/data';
import type { BlogPost } from '@/lib/supabase/types';
import Link from 'next/link';
import { useLang } from '@/components/site/language-provider';

export default function BlogPage() {
  const { t } = useLang();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBlogPosts().then((p) => {
      setPosts(p);
      setLoading(false);
    });
  }, []);

  return (
    <div className="container-custom py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{t('বাগান গাইড', 'Garden Guides')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('বাগান ও চাষ সম্পর্কে টিপস ও গাইড', 'Tips and guides on gardening and cultivation')}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-secondary" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
          {t('কোন আর্টিকেল নেই', 'No articles yet')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/30 hover:shadow-lg">
              {post.featured_image ? (
                <div className="aspect-video overflow-hidden bg-secondary/30">
                  <img src={post.featured_image} alt={post.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center bg-secondary/30 text-4xl">🌱</div>
              )}
              <div className="p-5">
                {post.category && <span className="text-xs font-medium text-primary">{post.category}</span>}
                <h2 className="mt-1 font-bold group-hover:text-primary">{post.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.content.slice(0, 120)}...</p>
                <span className="mt-3 inline-block text-sm font-medium text-primary">{t('আরও পড়ুন →', 'Read more →')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

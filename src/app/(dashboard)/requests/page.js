'use client';

import { useMemo, useState } from 'react';
import { MapPin, Search, HeartHandshake } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/common/EmptyState';

const INITIAL_REQUESTS = [
  {
    id: 'req-1',
    requesterName: 'Sarah Chen',
    verified: true,
    title: 'Warm lunch for family of 4',
    description:
      'Working double shifts this week with three young kids. Any freshly prepared pasta, soup, or rice dishes would help tremendously.',
    neighborhood: 'Downtown District',
    distance: '0.8 mi',
    urgency: 'high',
    urgencyLabel: 'Needed Today',
    category: 'Prepared Meals',
    postedAgo: '2 hours ago',
    offered: false,
  },
  {
    id: 'req-2',
    requesterName: 'Mike Rodriguez',
    verified: true,
    title: 'Plant-based dinners for grad student',
    description:
      'Open to vegetarian or vegan pantry staples, lentils, or extra cooked meals around campus.',
    neighborhood: 'University District',
    distance: '1.2 mi',
    urgency: 'medium',
    urgencyLabel: 'This Week',
    category: 'Vegetarian / Vegan',
    postedAgo: '5 hours ago',
    offered: false,
  },
  {
    id: 'req-3',
    requesterName: 'Elena Patel (for neighbors)',
    verified: true,
    title: 'Home-cooked dinner for elderly couple',
    description:
      'Coordinating meals for two neighbors with limited mobility. Mild seasoning and soft textures appreciated.',
    neighborhood: 'Maple Heights',
    distance: '0.5 mi',
    urgency: 'low',
    urgencyLabel: 'Flexible',
    category: 'Prepared Meals',
    postedAgo: '1 day ago',
    offered: false,
  },
  {
    id: 'req-4',
    requesterName: 'David Kim',
    verified: true,
    title: 'Fresh fruit and lunchbox snacks',
    description:
      'Looking for surplus apples, bananas, or whole-grain snacks for two elementary school kids.',
    neighborhood: 'Green Valley',
    distance: '2.1 mi',
    urgency: 'medium',
    urgencyLabel: 'Next Few Days',
    category: 'Fresh Produce',
    postedAgo: '3 hours ago',
    offered: false,
  },
];

export default function RequestsPage() {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [queryText, setQueryText] = useState('');
  const [urgency, setUrgency] = useState('all');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return requests.filter((req) => {
      if (urgency !== 'all' && req.urgency !== urgency) return false;
      if (!q) return true;
      return (
        req.title.toLowerCase().includes(q) ||
        req.description.toLowerCase().includes(q) ||
        req.neighborhood.toLowerCase().includes(q)
      );
    });
  }, [requests, queryText, urgency]);

  const handleOfferMeal = (requestId) => {
    setRequests((prev) =>
      prev.map((item) => (item.id === requestId ? { ...item, offered: true } : item))
    );
    toast.success('Meal offer sent! The requester has been notified with your contact details.');
  };

  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Workspace / Requests</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Community Meal Requests
        </h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
          Respond directly to neighbors who have requested meals or fresh groceries nearby.
        </p>
      </header>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search meal requests or neighborhoods..."
            className="pl-9 bg-input-background"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-muted self-start">
          {[
            { value: 'all', label: 'All' },
            { value: 'high', label: 'Needed Today' },
            { value: 'medium', label: 'This Week' },
            { value: 'low', label: 'Flexible' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setUrgency(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                urgency === opt.value
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="No matching meal requests"
          description="Try clearing your urgency filter or search terms."
          actionLabel="Reset Filters"
          onAction={() => {
            setQueryText('');
            setUrgency('all');
          }}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <article
              key={req.id}
              className="rounded-xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{req.requesterName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{req.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{req.postedAgo}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-medium ${
                      req.urgency === 'high'
                        ? 'text-destructive'
                        : req.urgency === 'medium'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {req.urgencyLabel}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-foreground">{req.title}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{req.description}</p>
                <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5 tabular-nums">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {req.neighborhood} ({req.distance})
                  </span>
                </p>
              </div>

              <div className="shrink-0">
                <Button
                  size="sm"
                  variant={req.offered ? 'outline' : 'default'}
                  disabled={req.offered}
                  onClick={() => handleOfferMeal(req.id)}
                  className="whitespace-nowrap"
                >
                  {req.offered ? 'Offer Sent' : 'Offer a Meal'}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

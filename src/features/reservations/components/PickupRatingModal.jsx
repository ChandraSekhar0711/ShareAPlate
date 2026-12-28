'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { submitPickupRating } from '../services/ratingService';

const RATING_LABELS = {
  1: 'Needs improvement',
  2: 'Below expectations',
  3: 'Good experience',
  4: 'Very smooth',
  5: 'Exceptional handoff',
};

export function PickupRatingModal({
  open,
  onOpenChange,
  reservation,
  raterUser,
  raterRole = 'claimant',
  onSubmitted,
}) {
  const [score, setScore] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setScore(5);
      setHovered(0);
      setNote('');
    }
  }, [open, reservation?.id]);

  if (!reservation) return null;

  const isDonor = raterRole === 'donor';
  const counterpartyName = isDonor
    ? reservation.claimantName || 'the receiver'
    : reservation.donorName || 'the donor';
  const displayScore = hovered || score;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!score || score < 1 || score > 5) {
      toast.error('Please pick a rating from 1 to 5 stars.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitPickupRating({
        reservation,
        raterUser,
        raterRole,
        score,
        note,
      });
      toast.success(`Thanks! Your ${score}-star rating was saved.`);
      if (onSubmitted) onSubmitted(created);
      onOpenChange(false);
    } catch (err) {
      toast.error(err?.message || 'Unable to submit feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[24px] border-border bg-card p-6 sm:p-7">
        <DialogHeader className="space-y-1.5 text-left">
          <DialogTitle className="font-display text-xl font-bold tracking-tight">
            Rate {counterpartyName}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Quick feedback for <span className="font-medium text-foreground">{reservation.listingTitle}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          <div className="space-y-2.5">
            <div
              className="flex items-center justify-center gap-2 py-2"
              role="radiogroup"
              aria-label="Star rating"
              onMouseLeave={() => setHovered(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= displayScore;
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={score === star}
                    aria-label={`${star} star${star === 1 ? '' : 's'}`}
                    onMouseEnter={() => setHovered(star)}
                    onClick={() => setScore(star)}
                    className="p-1.5 rounded-full transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/40 cursor-pointer"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        filled
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground/35'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-center text-xs font-medium text-muted-foreground">
              {RATING_LABELS[displayScore] || 'Select a rating'}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="pickup-rating-note" className="text-xs font-semibold">
                Short Note (Optional)
              </Label>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {note.length}/280
              </span>
            </div>
            <Textarea
              id="pickup-rating-note"
              rows={3}
              maxLength={280}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                isDonor
                  ? 'e.g., Arrived right on time and very polite.'
                  : 'e.g., Meal was fresh, well packed, and easy to find.'
              }
              className="rounded-xl bg-input-background border-border focus-visible:border-brand-purple/70 focus-visible:ring-brand-purple/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/80">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="emerald" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Rating'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

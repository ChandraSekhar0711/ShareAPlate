'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DIETARY_TAGS, FOOD_CATEGORIES } from '../constants/foodCategories';
import {
  normalizeBestBeforeIso,
  parseBestBeforeMs,
  toDatetimeLocalValue,
} from '../utils/listingExpiry';

function buildInitialState(listing, mode) {
  const existingMs = parseBestBeforeMs(
    listing?.bestBefore ?? listing?.bestBeforeTimestamp
  );
  const now = Date.now();
  const defaultFutureMs = now + 8 * 60 * 60 * 1000;
  const bestBeforeValue =
    mode === 'repost' || !existingMs || existingMs <= now
      ? toDatetimeLocalValue(defaultFutureMs)
      : toDatetimeLocalValue(existingMs);

  return {
    title: listing?.title || '',
    description: listing?.description || '',
    category: listing?.category || 'prepared-meals',
    servings: listing?.servings ?? 1,
    weightLbs: listing?.weightLbs ?? 1,
    bestBefore: bestBeforeValue,
    pickupInstructions: listing?.pickupInstructions || '',
    dietaryTags: Array.isArray(listing?.dietaryTags) ? listing.dietaryTags : [],
  };
}

export function EditListingDialog({
  listing,
  mode = 'edit',
  open,
  onOpenChange,
  onSave,
}) {
  const isRepost = mode === 'repost';
  const [formData, setFormData] = useState(() => buildInitialState(listing, mode));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && listing) {
      setFormData(buildInitialState(listing, mode));
    }
  }, [open, listing, mode]);

  if (!listing) return null;

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleDietaryTag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      dietaryTags: prev.dietaryTags.includes(tag)
        ? prev.dietaryTags.filter((item) => item !== tag)
        : [...prev.dietaryTags, tag],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = formData.title.trim();
    const description = formData.description.trim();

    if (title.length < 3) {
      toast.error('Meal title must be at least 3 characters.');
      return;
    }
    if (description.length < 10) {
      toast.error('Description must be at least 10 characters.');
      return;
    }

    const bestBeforeIso = normalizeBestBeforeIso(formData.bestBefore);
    if (!bestBeforeIso || new Date(bestBeforeIso).getTime() <= Date.now()) {
      toast.error('Best-before date and time must be in the future.');
      return;
    }

    setSaving(true);
    try {
      await onSave(listing.id, {
        title,
        description,
        category: formData.category,
        servings: Number(formData.servings) || 1,
        weightLbs: Number(formData.weightLbs) || 0,
        bestBefore: bestBeforeIso,
        pickupInstructions: formData.pickupInstructions.trim(),
        dietaryTags: formData.dietaryTags,
      });
      toast.success(
        isRepost
          ? `"${title}" is live again for nearby neighbors.`
          : `Updated "${title}".`
      );
      onOpenChange(false);
    } catch (err) {
      toast.error(err?.message || 'Unable to save listing changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl rounded-[24px] border-border bg-card max-h-[90vh] overflow-y-auto p-6 sm:p-7">
        <DialogHeader className="space-y-1.5 text-left">
          <DialogTitle className="font-display text-xl sm:text-2xl font-bold tracking-tight">
            {isRepost ? 'Repost Expired Meal' : 'Edit Listing Details'}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {isRepost
              ? 'Set a fresh best-before window and review meal details to make this listing available again.'
              : 'Update details for your available listing. Pickup location and donor ownership stay protected.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-listing-title" className="text-xs font-semibold">
              Meal Title
            </Label>
            <Input
              id="edit-listing-title"
              value={formData.title}
              onChange={(e) => updateField('title', e.target.value)}
              maxLength={160}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="edit-listing-category" className="text-xs font-semibold">
                Category
              </Label>
              <select
                id="edit-listing-category"
                value={formData.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="w-full h-11 rounded-xl border border-border bg-input-background px-3 text-sm text-foreground outline-none transition-colors hover:border-foreground/20 focus:border-brand-purple/70 focus:ring-2 focus:ring-brand-purple/20"
              >
                {FOOD_CATEGORIES.filter((c) => c.value !== 'all').map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-listing-servings" className="text-xs font-semibold">
                Servings
              </Label>
              <Input
                id="edit-listing-servings"
                type="number"
                min={1}
                max={200}
                value={formData.servings}
                onChange={(e) => updateField('servings', e.target.value)}
                className="tabular-nums"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-listing-weight" className="text-xs font-semibold">
                Weight (lbs)
              </Label>
              <Input
                id="edit-listing-weight"
                type="number"
                step="0.5"
                min={0}
                max={500}
                value={formData.weightLbs}
                onChange={(e) => updateField('weightLbs', e.target.value)}
                className="tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-listing-description" className="text-xs font-semibold">
              Description &amp; Allergen Notes
            </Label>
            <Textarea
              id="edit-listing-description"
              rows={3}
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              maxLength={2000}
              className="rounded-xl bg-input-background border-border focus-visible:border-brand-purple/70 focus-visible:ring-brand-purple/20"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">Dietary Tags</Label>
            <div className="flex flex-wrap gap-1.5">
              {DIETARY_TAGS.map((tag) => {
                const active = formData.dietaryTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDietaryTag(tag)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-listing-best-before" className="text-xs font-semibold">
              {isRepost ? 'New Best Before *' : 'Best Before *'}
            </Label>
            <Input
              id="edit-listing-best-before"
              type="datetime-local"
              value={formData.bestBefore}
              onChange={(e) => updateField('bestBefore', e.target.value)}
              className="tabular-nums"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-listing-instructions" className="text-xs font-semibold">
              Pickup Instructions (Optional)
            </Label>
            <Input
              id="edit-listing-instructions"
              value={formData.pickupInstructions}
              onChange={(e) => updateField('pickupInstructions', e.target.value)}
              placeholder="e.g., Ring buzzer #2, insulated cooler on porch"
              maxLength={500}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border/80">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="emerald" disabled={saving}>
              {isRepost ? (
                <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${saving ? 'animate-spin' : ''}`} />
              ) : (
                <Save className="w-3.5 h-3.5 mr-1.5" />
              )}
              {saving
                ? isRepost
                  ? 'Reposting...'
                  : 'Saving...'
                : isRepost
                  ? 'Repost Meal'
                  : 'Save Changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

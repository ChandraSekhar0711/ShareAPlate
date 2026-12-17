'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DIETARY_TAGS, FOOD_CATEGORIES } from '../constants/foodCategories';
import { useCreateListing } from '../hooks/useCreateListing';
import { FoodImageUpload } from './FoodImageUpload';
import { LocationPicker } from '@/features/discovery/components/LocationPicker';
import { isValidPickupCoordinates } from '../schemas/foodSchema';
import {
  normalizeBestBeforeIso,
  toDatetimeLocalValue,
} from '../utils/listingExpiry';
import { ROUTES } from '@/lib/constants/routes';

export function FoodForm() {
  const router = useRouter();
  const { submitListing, submitting, error } = useCreateListing();

  const defaultBestBefore = toDatetimeLocalValue(Date.now() + 8 * 60 * 60 * 1000);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'prepared-meals',
    servings: 4,
    weightLbs: 3.5,
    bestBefore: defaultBestBefore,
    pickupAddress: '',
    pickupInstructions: '',
    neighborhood: '',
    contactInfo: '',
    dietaryTags: [],
    imageUrl: '',
    coordinates: null,
  });

  const hasValidLocation =
    isValidPickupCoordinates(formData.coordinates) &&
    Boolean(String(formData.neighborhood || '').trim());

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

  const handleLocationChange = (loc) => {
    setFormData((prev) => ({
      ...prev,
      neighborhood: loc.name,
      coordinates: { lat: loc.lat, lng: loc.lng },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasValidLocation) {
      toast.error(
        'Please select a valid pickup location using GPS or neighborhood search before publishing.'
      );
      return;
    }
    const normalizedBestBefore =
      normalizeBestBeforeIso(formData.bestBefore) || formData.bestBefore;
    const result = await submitListing({
      ...formData,
      bestBefore: normalizedBestBefore,
    });
    if (result.success) {
      toast.success('Meal listing published to your neighborhood feed.');
      router.push(ROUTES.MY_LISTINGS);
    } else if (result.error) {
      toast.error(result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="food-title">Meal or Food Title *</Label>
          <Input
            id="food-title"
            placeholder="e.g., Fresh Vegetable Lasagna, Bakery Sourdough Loaves"
            value={formData.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="bg-input-background"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="food-category">Category *</Label>
          <select
            id="food-category"
            value={formData.category}
            onChange={(e) => updateField('category', e.target.value)}
            className="w-full h-10 rounded-md border border-input bg-input-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {FOOD_CATEGORIES.filter((c) => c.value !== 'all').map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="food-servings">Servings *</Label>
            <Input
              id="food-servings"
              type="number"
              min={1}
              max={200}
              value={formData.servings}
              onChange={(e) => updateField('servings', e.target.value)}
              className="bg-input-background tabular-nums"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="food-weight">Est. Weight (lbs)</Label>
            <Input
              id="food-weight"
              type="number"
              step="0.5"
              min={0.5}
              max={500}
              value={formData.weightLbs}
              onChange={(e) => updateField('weightLbs', e.target.value)}
              className="bg-input-background tabular-nums"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="food-description">Description & Allergen Notes *</Label>
        <Textarea
          id="food-description"
          rows={3}
          placeholder="Describe ingredients, packaging, storage status, and any allergen details..."
          value={formData.description}
          onChange={(e) => updateField('description', e.target.value)}
          className="bg-input-background"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Dietary Information</Label>
        <div className="flex flex-wrap gap-2">
          {DIETARY_TAGS.map((tag) => {
            const active = formData.dietaryTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleDietaryTag(tag)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  active
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="food-best-before">Best Before *</Label>
          <Input
            id="food-best-before"
            type="datetime-local"
            value={formData.bestBefore}
            onChange={(e) => updateField('bestBefore', e.target.value)}
            className="bg-input-background tabular-nums"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="food-contact">Contact Phone or Email *</Label>
          <Input
            id="food-contact"
            placeholder="(555) 234-5678 or name@example.org"
            value={formData.contactInfo}
            onChange={(e) => updateField('contactInfo', e.target.value)}
            className="bg-input-background"
            required
          />
        </div>
      </div>

      <LocationPicker
        value={{
          name: formData.neighborhood,
          lat: formData.coordinates?.lat,
          lng: formData.coordinates?.lng,
        }}
        onChange={handleLocationChange}
      />

      <div className="space-y-1.5">
        <Label htmlFor="food-address">Exact Pickup Address *</Label>
        <Input
          id="food-address"
          placeholder="e.g., 420 Oak St, Apt 2B (shared only after you accept a pickup request)"
          value={formData.pickupAddress}
          onChange={(e) => updateField('pickupAddress', e.target.value)}
          className="bg-input-background"
          required
        />
        <p className="text-xs text-muted-foreground">
          Only your neighborhood is shown publicly. Exact address &amp; contact unlock only for the claimant you accept.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="food-pickup-instructions">Pickup Instructions (Optional)</Label>
        <Input
          id="food-pickup-instructions"
          placeholder="e.g., Ring buzzer #2, insulated cooler on front porch, text 5 mins before arrival"
          value={formData.pickupInstructions}
          onChange={(e) => updateField('pickupInstructions', e.target.value)}
          className="bg-input-background"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Food Photo</Label>
        <FoodImageUpload
          value={formData.imageUrl}
          onChange={(url) => updateField('imageUrl', url)}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {!hasValidLocation && (
        <p className="text-xs text-amber-700 dark:text-amber-300">
          Select a valid pickup location above using GPS or neighborhood search to enable publishing.
        </p>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting || !hasValidLocation}>
          {submitting ? 'Publishing Listing...' : 'Publish Food Donation'}
        </Button>
      </div>
    </form>
  );
}

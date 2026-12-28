'use client';

import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { uploadFoodImage } from '@/lib/firebase/storage';
import { useAuth } from '@/features/auth/hooks/useAuth';

const PRESET_PHOTOS = [
  { label: 'Homemade Pasta', url: '/images/food-homemade-pasta.jpg' },
  { label: 'Produce Basket', url: '/images/food-fresh-produce.jpg' },
  { label: 'Community Kitchen', url: '/images/about-community-kitchen.jpg' },
];

export function FoodImageUpload({ value, onChange }) {
  const { user } = useAuth();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    onChange(previewUrl);
    setUploading(true);
    try {
      const uploadedUrl = await uploadFoodImage(file, user?.uid || 'guest');
      if (uploadedUrl) {
        onChange(uploadedUrl);
      }
    } catch {
      // Keep local object URL preview when Storage rules disallow unauthenticated upload
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative rounded-[18px] overflow-hidden border border-border h-52 bg-muted">
          <ImageWithFallback
            src={value}
            alt="Selected food listing preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-card/95 text-foreground flex items-center justify-center border border-border hover:bg-card shadow-sm cursor-pointer"
            aria-label="Remove photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="rounded-[18px] border border-dashed border-border bg-secondary/40 p-8 text-center space-y-3">
          <div className="mx-auto w-11 h-11 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground shadow-2xs">
            <Upload className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              {uploading ? 'Uploading meal photo...' : 'Upload a photo of your food'}
            </p>
            <p className="text-xs text-muted-foreground">
              Clear photos help neighbors identify portions and freshness quickly.
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            Choose Image
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Sample photos:</span>
        {PRESET_PHOTOS.map((preset) => (
          <button
            key={preset.url}
            type="button"
            onClick={() => onChange(preset.url)}
            className={`px-3 py-1 rounded-full border transition-colors cursor-pointer ${
              value === preset.url
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-card hover:border-foreground/25 hover:text-foreground'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}

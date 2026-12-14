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
        <div className="relative rounded-lg overflow-hidden border border-border h-48 bg-muted">
          <ImageWithFallback
            src={value}
            alt="Selected food listing preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-md bg-background/90 text-foreground flex items-center justify-center border border-border hover:bg-background"
            aria-label="Remove photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border bg-background p-6 text-center space-y-3">
          <Upload className="w-6 h-6 mx-auto text-muted-foreground" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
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
        <span>Or use sample photo:</span>
        {PRESET_PHOTOS.map((preset) => (
          <button
            key={preset.url}
            type="button"
            onClick={() => onChange(preset.url)}
            className={`px-2.5 py-1 rounded-md border transition-colors ${
              value === preset.url
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border hover:text-foreground'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}

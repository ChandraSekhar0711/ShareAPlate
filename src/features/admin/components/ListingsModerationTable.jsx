'use client';

import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { formatPickupWindow } from '@/lib/utils/dateUtils';
import { getCategoryLabel, LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';

export function ListingsModerationTable({ listings = [], onSetStatus, onDelete }) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
          <tr>
            <th className="py-3 px-4 font-medium">Listing</th>
            <th className="py-3 px-4 font-medium">Donor</th>
            <th className="py-3 px-4 font-medium">Neighborhood</th>
            <th className="py-3 px-4 font-medium text-right">Servings</th>
            <th className="py-3 px-4 font-medium">Best Before</th>
            <th className="py-3 px-4 font-medium">Status</th>
            <th className="py-3 px-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {listings.map((item) => (
            <tr key={item.id} className="hover:bg-muted/30 transition-colors">
              <td className="py-3 px-4">
                <p className="font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{getCategoryLabel(item.category)}</p>
              </td>
              <td className="py-3 px-4 text-muted-foreground">{item.donorName}</td>
              <td className="py-3 px-4 text-muted-foreground">{item.neighborhood}</td>
              <td className="py-3 px-4 text-right font-mono tabular-nums text-foreground">
                {item.servings}
              </td>
              <td className="py-3 px-4 text-xs text-muted-foreground tabular-nums">
                {formatPickupWindow(item.bestBefore)}
              </td>
              <td className="py-3 px-4 capitalize text-xs font-medium text-foreground">
                {item.status}
              </td>
              <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const next =
                      item.status === LISTING_STATUS.AVAILABLE
                        ? LISTING_STATUS.COMPLETED
                        : LISTING_STATUS.AVAILABLE;
                    onSetStatus(item.id, next);
                    toast.success(`Marked "${item.title}" as ${next}`);
                  }}
                >
                  {item.status === LISTING_STATUS.AVAILABLE ? 'Close' : 'Reopen'}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    onDelete(item.id);
                    toast.success(`Removed "${item.title}"`);
                  }}
                >
                  Remove
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

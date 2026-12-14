import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-6 py-24">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="mx-auto w-12 h-12 rounded-lg border border-border bg-card flex items-center justify-center text-primary">
          <Compass className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono tabular-nums text-muted-foreground">Error 404</p>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            This plate could not be found
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The page you requested may have moved or been claimed. Return home or browse fresh meals available nearby.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button asChild variant="outline">
            <Link href={ROUTES.HOME}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back Home
            </Link>
          </Button>
          <Button asChild>
            <Link href={ROUTES.FOOD}>Browse Food</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

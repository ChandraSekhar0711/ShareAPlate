'use client';

import { ArrowRight, Plus, UtensilsCrossed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GradientText } from '@/components/shared/GradientText';
import { ROUTES } from '@/lib/constants/routes';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ambient-cta-glow"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center space-y-6">
        <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-foreground">
          Be part of{' '}
          <GradientText variant="brand">the change.</GradientText>
        </h2>

        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto">
          Share what you can. Find what you need. Together, we can reduce food waste.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            asChild
            variant="emerald"
            size="lg"
            className="h-12 px-7 text-sm sm:text-[15px] shadow-soft"
          >
            <AuthGatedLink
              href={ROUTES.DONATE}
              reason="Sign in to donate surplus food."
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Donate Food
            </AuthGatedLink>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 px-7 text-sm sm:text-[15px] bg-card shadow-2xs"
          >
            <AuthGatedLink
              href={ROUTES.FOOD}
              reason="Sign in to explore available food near you."
            >
              <UtensilsCrossed className="w-4 h-4 mr-1.5 text-muted-foreground" />
              Explore Food
              <ArrowRight className="w-4 h-4 ml-1.5 text-muted-foreground" />
            </AuthGatedLink>
          </Button>
        </div>
      </div>
    </section>
  );
}

'use client';

import { ShieldCheck } from 'lucide-react';
import { GradientText } from '@/components/shared/GradientText';
import { FoodForm } from '@/features/food-listings/components/FoodForm';

const GUIDELINES = [
  'Label common allergens clearly (nuts, dairy, gluten, soy, shellfish).',
  'Only post food stored safely at proper refrigeration or holding temperatures.',
  'Include a realistic best-before window and clear porch, lobby, or counter handoff notes.',
  'All donations on ShareAPlate are 100% free with zero commercial exchange.',
];

export default function DonatePage() {
  return (
    <div className="space-y-8">
      <header className="pb-6 border-b border-border/80 space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Workspace / Donate
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
          Share <GradientText variant="brand">surplus food</GradientText>
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Publish extra home-cooked portions, fresh produce, or cafe trays so nearby neighbors can claim them before they go to waste.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 rounded-[24px] border border-border bg-card p-6 sm:p-8 shadow-soft">
          <FoodForm />
        </div>

        <aside className="lg:col-span-4 rounded-[24px] border border-border bg-card p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 dark:bg-emerald-950/60 dark:border-emerald-900/60 text-[#16A34A] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <h2 className="font-display text-base font-semibold text-foreground">
              Food Safety Checklist
            </h2>
          </div>
          <ul className="space-y-3.5 text-sm text-muted-foreground">
            {GUIDELINES.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-[#16A34A] font-medium mt-0.5 tabular-nums">
                  0{idx + 1}.
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

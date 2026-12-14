'use client';

import { FoodForm } from '@/features/food-listings/components/FoodForm';

const GUIDELINES = [
  'Label common allergens clearly (nuts, dairy, gluten, soy, shellfish).',
  'Only post food stored safely at proper refrigeration or holding temperatures.',
  'Include a realistic pickup window and clear porch, lobby, or counter handoff notes.',
  'All donations on ShareAPlate are 100% free with zero commercial exchange.',
];

export default function DonatePage() {
  return (
    <div className="space-y-8">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Workspace / Donate</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Share Surplus Food
        </h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
          Publish extra home-cooked portions, fresh produce, or cafe trays so nearby neighbors can claim them before they go to waste.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 rounded-xl border border-border bg-card p-6">
          <FoodForm />
        </div>

        <aside className="lg:col-span-4 rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-base font-semibold text-foreground">Food Safety Checklist</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {GUIDELINES.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-primary mt-0.5 tabular-nums">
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

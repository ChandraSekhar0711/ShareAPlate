'use client';

import { ROLE_OPTIONS } from '@/lib/constants/roles';

export function RoleSelector({ value, onChange, disabled = false }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">How will you participate?</p>
      <div className="grid gap-2.5 sm:grid-cols-3">
        {ROLE_OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={`text-left rounded-lg border p-3 transition-colors ${
                selected
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground hover:border-foreground/30'
              }`}
            >
              <p className="text-sm font-semibold text-foreground">{option.label}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-snug">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

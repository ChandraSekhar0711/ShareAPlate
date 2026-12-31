'use client';

import { ROLE_OPTIONS } from '@/lib/constants/roles';

export function RoleSelector({ value, onChange, disabled = false }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">How will you participate?</p>
      <div className="grid gap-2.5 sm:grid-cols-3">
        {ROLE_OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={`text-left rounded-md border p-3 transition-colors cursor-pointer ${
                selected
                  ? 'border-[#183228] bg-[#ECF0E8] text-[#183228] dark:border-[#9FC0A3] dark:bg-[#1A261E] dark:text-[#F4F0E8]'
                  : 'border-[#D8CEBC] bg-[#FBF8F3] text-[#4A554E] hover:border-[#183228]/40 hover:bg-[#F3ECE0] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#B9C4BA] dark:hover:border-[#9FC0A3]/50'
              }`}
            >
              <p className="text-sm font-semibold text-[#183228] dark:text-[#F4F0E8]">{option.label}</p>
              <p className="text-xs text-[#636E5E] dark:text-[#9DA997] mt-1 leading-snug">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

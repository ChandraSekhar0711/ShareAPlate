import { useId } from 'react';

export function BrandMark({ className = 'w-7 h-7' }) {
  const gradId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="4"
          y1="34"
          x2="36"
          y2="6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="45%" stopColor="#8B5CF6" />
          <stop offset="78%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* Geometric concentric plate / sharing arcs matching minimalist linework style */}
      <circle
        cx="20"
        cy="20"
        r="16"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
      />
      <circle
        cx="20"
        cy="20"
        r="10.5"
        stroke={`url(#${gradId})`}
        strokeWidth="1.8"
        strokeOpacity="0.85"
      />
      <path
        d="M14.2 21C14.2 17.7967 16.7967 15.2 20 15.2C23.2033 15.2 25.8 17.7967 25.8 21"
        stroke={`url(#${gradId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M12.5 23.8H27.5"
        stroke={`url(#${gradId})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="12.2" r="1.4" fill={`url(#${gradId})`} />
    </svg>
  );
}

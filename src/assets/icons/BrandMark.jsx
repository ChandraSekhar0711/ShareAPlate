export function BrandMark({ className = 'w-7 h-7' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="16" className="fill-primary" />
      <circle cx="18" cy="18" r="10.5" className="fill-background" />
      <path
        d="M13 18.5C13 15.7386 15.2386 13.5 18 13.5C20.7614 13.5 23 15.7386 23 18.5"
        className="stroke-primary"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M12 20.5H24"
        className="stroke-foreground"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

import { cn } from '@/lib/utils';

export function GradientText({
  children,
  variant = 'brand',
  as: Component = 'span',
  className = '',
}) {
  const gradientClass =
    variant === 'cool' ? 'text-gradient-cool' : 'text-gradient-brand';

  return (
    <Component className={cn(gradientClass, className)}>{children}</Component>
  );
}

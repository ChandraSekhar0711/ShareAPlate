import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function PrimaryButton({
  className = '',
  emerald = false,
  ...props
}) {
  return (
    <Button
      variant={emerald ? 'emerald' : 'default'}
      className={cn('rounded-full font-medium', className)}
      {...props}
    />
  );
}

export function SecondaryButton({ className = '', ...props }) {
  return (
    <Button
      variant="outline"
      className={cn('rounded-full font-medium', className)}
      {...props}
    />
  );
}

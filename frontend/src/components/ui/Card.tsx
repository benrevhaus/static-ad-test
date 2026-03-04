import { clsx } from 'clsx';
import { type HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
}

export function Card({ selected, className, children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={clsx(
        'rounded-xl bg-white border transition-all duration-200',
        selected ? 'border-brand-sage ring-2 ring-brand-sage shadow-md' : 'border-brand-beige-dark hover:border-brand-sage hover:shadow-sm',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('px-6 py-4 border-b border-brand-beige', className)} {...props}>{children}</div>;
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('px-6 py-4', className)} {...props}>{children}</div>;
}

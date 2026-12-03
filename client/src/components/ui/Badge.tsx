import React, { type HTMLAttributes, type ElementType, type ReactNode } from 'react';

const badgeVariants = {
  default: 'bg-slate-100 text-slate-700 border-slate-200',
  brand: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200'
} as const;

const badgeSizes = {
  sm: 'px-2 py-0.5 text-2xs',
  md: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm'
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  variant?: keyof typeof badgeVariants;
  size?: keyof typeof badgeSizes;
  icon?: ElementType;
  className?: string;
}

export const Badge = ({ children, variant = 'default', size = 'md', icon: Icon, className = '', ...props }: BadgeProps) => (
  <span
    className={`inline-flex items-center font-semibold rounded-full border gap-1 select-none ${badgeVariants[variant] || badgeVariants.default} ${badgeSizes[size] || badgeSizes.md} ${className}`}
    {...props}
  >
    {Icon && <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />}
    <span>{children}</span>
  </span>
);

export default Badge;

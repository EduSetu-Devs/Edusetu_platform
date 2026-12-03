import React, { type HTMLAttributes, type ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export const Card = ({ children, className = '', hoverEffect = false, ...props }: CardProps) => (
  <div
    className={`bg-white rounded-2xl border border-slate-200/90 shadow-2xs ${hoverEffect ? 'hover:shadow-md hover:border-slate-300 transition-all duration-200' : ''} ${className}`}
    {...props}
  >
    {children}
  </div>
);

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export const CardHeader = ({ title, subtitle, action, className = '', ...props }: CardHeaderProps) => (
  <div className={`p-5 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-4 ${className}`} {...props}>
    <div>
      {title && <h3 className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">{title}</h3>}
      {subtitle && <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

export const CardContent = ({ children, className = '', ...props }: CardContentProps) => (
  <div className={`p-5 sm:p-6 ${className}`} {...props}>
    {children}
  </div>
);

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

export const CardFooter = ({ children, className = '', ...props }: CardFooterProps) => (
  <div className={`p-4 sm:p-5 bg-slate-50/70 border-t border-slate-100 rounded-b-2xl ${className}`} {...props}>
    {children}
  </div>
);

export default Card;

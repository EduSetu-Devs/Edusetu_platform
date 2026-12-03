import React from 'react';

export const Input = React.forwardRef(({
  label,
  error,
  helperText,
  icon: Icon,
  iconRight: IconRight,
  id,
  className = '',
  required = false,
  ...props
}, ref) => {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  const errorId = inputId ? `${inputId}-error` : undefined;

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700">
          {label} {required && <span className="text-charcoal">*</span>}
        </label>
      )}
      <div className="relative rounded-xl shadow-2xs">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={`w-fullrounded-xlborderbg-whitepx-3.5py-2.5text-smtext-slate-900placeholder:text-slate-400transition-colorsduration-150focus-visible:outline-nonefocus-visible:ring-2focus-visible:ring-indigo-500focus-visible:ring-offset-1disabled:bg-slate-50disabled:text-slate-500disabled:cursor-not-allowed${Icon?'pl-10':''}${IconRight?'pr-10':''}${error?'border-rose-400 text-charcoal focus-visible:ring-rose-500':'border-slate-200hover:border-slate-300'}${className}`}
          {...props}
        />
        {IconRight && (
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400">
            {IconRight}
          </div>
        )}
      </div>
      {error ? (
        <p id={errorId} className="text-xs text-charcoal font-medium pl-0.5">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-slate-500 pl-0.5">{helperText}</p>
      ) : null}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;

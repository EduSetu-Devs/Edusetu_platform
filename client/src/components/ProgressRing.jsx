import React from 'react';

/**
 * Accessible progress ring (Stage 5+).
 *
 * Pure SVG; the numeric value is exposed to screen readers via role="progressbar"
 * with aria-valuenow/text. The visible label is part of the accessible name.
 */
const ProgressRing = ({ value = 0, size = 96, stroke = 8, label, ariaLabel, color = 'currentColor' }) => {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div
      className="inline-flex items-center justify-center"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={ariaLabel || label || `${Math.round(clamped)} percent`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" className="fill-current font-black" style={{ fontSize: size * 0.22 }}>
          {Math.round(clamped)}%
        </text>
      </svg>
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
};

export default ProgressRing;

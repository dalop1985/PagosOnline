import React from 'react'

export function Checkbox({ checked = false, onCheckedChange, className = '', ...props }) {
  const base = 'h-4 w-4 rounded border border-border bg-transparent text-primary focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed'
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onCheckedChange?.(e.target.checked)}
      className={`${base} ${className}`.trim()}
      {...props}
    />
  )
}
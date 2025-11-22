import React from 'react'

export function Textarea({ className = '', ...props }) {
  const base = 'w-full rounded-md border border-border bg-transparent px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed'
  return <textarea className={`${base} ${className}`.trim()} {...props} />
}
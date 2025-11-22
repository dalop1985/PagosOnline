import React, { createContext, useContext, useState } from 'react'

const Ctx = createContext(null)

export function DropdownMenu({ children, onOpenChange }) {
  const [open, setOpen] = useState(false)
  const api = {
    open,
    setOpen: (v) => {
      setOpen(v)
      onOpenChange?.(v)
    },
  }
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function DropdownMenuTrigger({ asChild = false, onClick, children, className = '' }) {
  const { open, setOpen } = useContext(Ctx)
  const handleClick = (e) => {
    onClick?.(e)
    setOpen(!open)
  }
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onClick: handleClick,
      className: `${children.props.className || ''} ${className}`.trim(),
    })
  }
  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  )
}

export function DropdownMenuContent({ children, className = '', align = 'start' }) {
  const { open, setOpen } = useContext(Ctx)
  if (!open) return null
  const base = 'min-w-[8rem] rounded-md border border-border bg-background text-foreground shadow-lg'
  const alignClass = align === 'end' ? 'text-right' : ''
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      <div className={`relative z-50 ${base} ${alignClass} ${className}`.trim()}>{children}</div>
    </>
  )
}

export function DropdownMenuItem({ onSelect, onClick, children, className = '' }) {
  const { setOpen } = useContext(Ctx)
  const handle = (e) => {
    onSelect?.()
    onClick?.(e)
    setOpen(false)
  }
  const base = 'cursor-pointer px-2 py-1.5 hover:bg-muted text-foreground'
  return (
    <div role="menuitem" tabIndex={0} onClick={handle} className={`${base} ${className}`.trim()}>
      {children}
    </div>
  )
}

export function DropdownMenuSeparator({ className = '' }) {
  const base = 'my-1 h-px bg-border'
  return <div className={`${base} ${className}`.trim()} />
}
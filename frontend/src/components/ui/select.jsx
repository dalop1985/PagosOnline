import React from 'react'

function flattenItems(children, acc = []) {
  React.Children.forEach(children, (child) => {
    if (!child) return
    const typeName = child?.type?.displayName
    if (typeName === 'SelectContent') {
      flattenItems(child.props.children, acc)
    } else if (typeName === 'SelectItem') {
      acc.push({ value: child.props.value, label: child.props.children })
    } else if (child.props && child.props.children) {
      flattenItems(child.props.children, acc)
    }
  })
  return acc
}

export function Select({ value, onValueChange, children, className = '' }) {
  let triggerClass = className
  let placeholder = null
  React.Children.forEach(children, (child) => {
    const typeName = child?.type?.displayName
    if (typeName === 'SelectTrigger') {
      triggerClass = child.props.className || triggerClass
    } else if (typeName === 'SelectValue') {
      placeholder = child.props.placeholder || placeholder
    }
  })
  const items = flattenItems(children, [])
  const base = 'rounded-md border border-border bg-transparent px-2 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed'
  const finalClass = `${base} ${triggerClass}`.trim()
  const hasEmptyOption = items.some((it) => it.value === '' || it.value === undefined)
  const options = placeholder && !hasEmptyOption ? [{ value: '', label: placeholder }, ...items] : items
  return (
    <select value={value} onChange={(e) => onValueChange?.(e.target.value)} className={finalClass}>
      {options.map((it, idx) => (
        <option key={idx} value={it.value ?? ''}>
          {Array.isArray(it.label)
            ? React.Children.toArray(it.label).map((c) => (typeof c === 'string' ? c : '')).join('')
            : it.label}
        </option>
      ))}
    </select>
  )
}

export function SelectTrigger({ children, className = '' }) {
  return children
}
SelectTrigger.displayName = 'SelectTrigger'

export function SelectContent({ children }) {
  return children
}
SelectContent.displayName = 'SelectContent'

export function SelectItem({ value, children }) {
  return null
}
SelectItem.displayName = 'SelectItem'

export function SelectValue({ placeholder }) {
  return null
}
SelectValue.displayName = 'SelectValue'
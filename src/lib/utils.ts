import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value)
}

export function formatDate(value: unknown): string {
  if (!value) return ''
  const d = new Date(String(value))
  return isNaN(d.getTime()) ? String(value) : d.toLocaleDateString()
}

export function isNullish(value: unknown): boolean {
  return value === null || value === undefined || value === ''
}

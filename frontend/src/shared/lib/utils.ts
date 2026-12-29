import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function countOf(count: number, noun: string): string {
  return `${formatNumber(count)} ${noun}${count === 1 ? '' : 's'}`;
}

export function formatMoney(amount: number): string {
  return `₽ ${formatNumber(amount)}`;
}

export function nameInitials(username: string): string {
  return username
    .split('_')
    .filter((word) => word !== '')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function formatPokedexNumber(pokedexNumber: number): string {
  return pokedexNumber.toString().padStart(4, '0');
}

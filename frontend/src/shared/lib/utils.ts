import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const moneyFormatter = new Intl.NumberFormat('en-US');

export function formatMoney(amount: number): string {
  return `₽ ${moneyFormatter.format(amount)}`;
}

export function nameInitials(name: string): string {
  return name
    .split(' ')
    .filter((word) => word !== '')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function formatPokedexNumber(pokedexNumber: number): string {
  return pokedexNumber.toString().padStart(4, '0');
}

import { Injectable, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AppLanguage, TranslationKey, translations } from './translations';

const LANGUAGE_KEY = 'language';
export const SUPPORTED_LANGUAGES = ['en', 'ar'] as const;
export type { AppLanguage };

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly initial = this.readSaved();
  private readonly languageSubject = new BehaviorSubject<AppLanguage>(this.initial);
  readonly language$ = this.languageSubject.asObservable();
  /** Reading this in a template makes the view follow language changes. */
  readonly current = signal<AppLanguage>(this.initial);

  constructor() { this.applyDirection(this.initial); }

  setLanguage(lang: string): void {
    if (!this.isSupported(lang) || lang === this.current()) return;
    this.current.set(lang);
    this.languageSubject.next(lang);
    try { localStorage.setItem(LANGUAGE_KEY, lang); } catch { /* session only */ }
    this.applyDirection(lang);
  }

  getCurrentLanguage(): AppLanguage { return this.current(); }
  get locale(): string { return this.current() === 'ar' ? 'ar-EG' : 'en-US'; }
  get isRtl(): boolean { return this.current() === 'ar'; }

  t(key: TranslationKey, params: Record<string, string | number> = {}): string {
    const table = translations[this.current()] as Record<string, string>;
    const fallback = translations.en as Record<string, string>;
    let text = table[key] ?? fallback[key] ?? key;
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, typeof value === 'number' ? this.formatNumber(value) : value);
    }
    return text;
  }

  formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
    return new Intl.NumberFormat(this.locale, options).format(value);
  }
  formatRating(value: number): string {
    return this.formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }
  formatDate(value: string | Date | null | undefined): string {
    if (!value) return '';
    const date = value instanceof Date ? value : new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(this.locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }
  formatYear(value: string | null | undefined): string {
    if (!value) return '';
    const year = Number(value.slice(0, 4));
    return Number.isFinite(year) && year > 0 ? this.formatNumber(year, { useGrouping: false }) : '';
  }
  private readSaved(): AppLanguage {
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY);
      return this.isSupported(saved) ? saved : 'en';
    } catch { return 'en'; }
  }
  private isSupported(lang: string | null): lang is AppLanguage { return lang === 'en' || lang === 'ar'; }
  private applyDirection(lang: AppLanguage): void {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
}

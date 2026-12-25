import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly initial = this.readSavedTheme();
  private readonly darkModeSubject = new BehaviorSubject<boolean>(this.initial);
  readonly darkMode$: Observable<boolean> = this.darkModeSubject.asObservable();
  readonly isDark = signal<boolean>(this.initial);

  constructor() { this.applyTheme(this.initial); }

  isDarkMode(): boolean { return this.isDark(); }
  toggleDarkMode(): void { this.setDarkMode(!this.isDark()); }
  setDarkMode(isDark: boolean): void {
    try { localStorage.setItem('darkMode', isDark.toString()); } catch { /* session only */ }
    this.isDark.set(isDark);
    this.darkModeSubject.next(isDark);
    this.applyTheme(isDark);
  }
  getCurrentTheme(): 'light' | 'dark' { return this.isDark() ? 'dark' : 'light'; }

  private readSavedTheme(): boolean {
    try {
      const saved = localStorage.getItem('darkMode');
      if (saved !== null) return saved === 'true';
    } catch { /* use system preference */ }
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  private applyTheme(isDark: boolean): void {
    if (typeof document === 'undefined') return;
    const theme = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-bs-theme', theme);
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#121110' : '#f6f2ea');
  }
}

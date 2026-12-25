import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('applies and persists an explicit theme choice', () => {
    const service = TestBed.inject(ThemeService);
    service.setDarkMode(true);
    expect(service.isDark()).toBeTrue();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('darkMode')).toBe('true');

    service.setDarkMode(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('darkMode')).toBe('false');
  });

  it('toggles the theme', () => {
    const service = TestBed.inject(ThemeService);
    const before = service.isDarkMode();
    service.toggleDarkMode();
    expect(service.isDarkMode()).toBe(!before);
  });
});

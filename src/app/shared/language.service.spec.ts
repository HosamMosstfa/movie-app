import { TestBed } from '@angular/core/testing';
import { LanguageService } from './language.service';
import { translations } from './translations';

describe('LanguageService', () => {
  let service: LanguageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(LanguageService);
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
  });

  it('has the same translation keys in English and Arabic', () => {
    expect(Object.keys(translations.ar).sort()).toEqual(Object.keys(translations.en).sort());
  });

  it('translates the interface and switches direction with Arabic', () => {
    expect(service.t('home')).toBe('Home');
    service.setLanguage('ar');
    expect(service.t('home')).toBe('الرئيسية');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(localStorage.getItem('language')).toBe('ar');
  });

  it('ignores unsupported languages', () => {
    service.setLanguage('fr');
    expect(service.getCurrentLanguage()).toBe('en');
  });

  it('formats numbers, ratings and dates for the active locale', () => {
    service.setLanguage('ar');
    expect(service.formatRating(8.5)).toContain('٨');
    expect(service.formatYear('2026-12-25')).toBe('٢٠٢٦');
    expect(service.formatDate('2026-12-25')).toContain('٢٠٢٦');
  });

  it('interpolates translated parameters', () => {
    expect(service.t('pageOf', { page: 2, total: 9 })).toBe('Page 2 of 9');
    service.setLanguage('ar');
    expect(service.t('pageOf', { page: 2, total: 9 })).toContain('٢');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../../shared/language.service';
import { Footer } from './footer';

describe('Footer', () => {
  let fixture: ComponentFixture<Footer>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
  });

  it('renders menu links and the current year', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Wishlist');
    expect(text).toContain(String(new Date().getFullYear()));
    expect(text).toContain('TMDB');
    expect(fixture.nativeElement.querySelector('a[href="/home"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/register"]')).not.toBeNull();
  });

  it('follows the selected language, including the year format', () => {
    const i18n = TestBed.inject(LanguageService);
    i18n.setLanguage('ar');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('قائمتي');
    expect(text).toContain(
      i18n.formatNumber(new Date().getFullYear(), { useGrouping: false }),
    );
  });
});

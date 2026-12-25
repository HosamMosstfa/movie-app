import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Firebase } from '../../shared/firebase';
import { LanguageService } from '../../shared/language.service';
import { WishlistService } from '../../shared/wishlist-service';
import { Header } from './header';

describe('Header', () => {
  let fixture: ComponentFixture<Header>;
  let wishlistCount = 0;
  let currentUserId: string | null = null;

  beforeEach(async () => {
    localStorage.clear();
    wishlistCount = 0;
    currentUserId = null;
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        {
          provide: Firebase,
          useValue: { watchAuthState: () => of(null), logoutUser: () => Promise.resolve() },
        },
        {
          provide: WishlistService,
          useValue: {
            getCurrentUserId: () => currentUserId,
            getWishlistCount: () => wishlistCount,
            getWishlistCountObservable: () => of(wishlistCount),
            setCurrentUserId: () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
  });

  it('shows a login link when signed out', () => {
    expect(fixture.componentInstance.currentUser).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Log in');
    expect(fixture.nativeElement.querySelector('a[href="/login"]')).not.toBeNull();
  });

  it('follows the selected language', () => {
    TestBed.inject(LanguageService).setLanguage('ar');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('الرئيسية');
    expect(fixture.nativeElement.textContent).toContain('تسجيل الدخول');
  });

  it('opens the account menu and closes it with Escape', () => {
    const component = fixture.componentInstance;
    component.currentUser = { uid: 'u1', email: 'h@example.com', displayName: 'Hossam' };
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.account-btn') as HTMLButtonElement;
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('[role="menu"]')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Settings');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(component.accountOpen).toBeFalse();
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
  });

  it('closes the account menu on an outside click', () => {
    const component = fixture.componentInstance;
    component.currentUser = { uid: 'u1', email: null, displayName: 'Hossam' };
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.account-btn') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(component.accountOpen).toBeTrue();

    document.body.click();
    fixture.detectChanges();
    expect(component.accountOpen).toBeFalse();
  });

  it('toggles the mobile panel', () => {
    const component = fixture.componentInstance;
    const toggle = fixture.nativeElement.querySelector('.mobile-toggle') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    toggle.click();
    fixture.detectChanges();
    expect(component.mobileOpen).toBeTrue();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('#mobile-nav')).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(component.mobileOpen).toBeFalse();
  });
});

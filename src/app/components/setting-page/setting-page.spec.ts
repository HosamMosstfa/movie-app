import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AlertService } from '../../shared/alert-service';
import { Firebase } from '../../shared/firebase';
import { WishlistService } from '../../shared/wishlist-service';
import { SettingPage } from './setting-page';

describe('SettingPage', () => {
  let fixture: ComponentFixture<SettingPage>;
  let alert: jasmine.SpyObj<AlertService>;

  beforeEach(async () => {
    localStorage.clear();
    alert = jasmine.createSpyObj<AlertService>('AlertService', ['show']);
    await TestBed.configureTestingModule({
      imports: [SettingPage],
      providers: [
        provideRouter([]),
        {
          provide: Firebase,
          useValue: {
            watchAuthState: () =>
              of({ uid: 'u1', email: 'a@b.com', displayName: 'Hossam' }),
            logoutUser: () => Promise.resolve(),
          },
        },
        {
          provide: WishlistService,
          useValue: {
            getWishlistCount: () => 2,
            getWishlistCountObservable: () => of(2),
            setCurrentUserId: () => undefined,
          },
        },
        { provide: AlertService, useValue: alert },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingPage);
    fixture.detectChanges();
  });

  it('shows the signed-in account and wishlist count', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Hossam');
    expect(text).toContain('a@b.com');
    expect(text).toContain('2 movies');
  });

  it('uses the singular form for a one-movie wishlist', () => {
    fixture.componentInstance.wishlistCount = 1;
    expect(fixture.componentInstance.wishlistCountText()).toBe('1 movie');
    fixture.componentInstance.wishlistCount = 0;
    expect(fixture.componentInstance.wishlistCountText()).toBe('0 movies');
  });

  it('switches the theme', () => {
    fixture.componentInstance.setTheme(true);
    expect(fixture.componentInstance.isDarkMode).toBeTrue();
    expect(localStorage.getItem('darkMode')).toBe('true');

    fixture.componentInstance.setTheme(false);
    expect(fixture.componentInstance.isDarkMode).toBeFalse();
  });

  it('offers only English and Arabic, and confirms in the new language', () => {
    const component = fixture.componentInstance;
    const languageGroup = fixture.nativeElement.querySelectorAll('.segmented')[1];
    expect(languageGroup.querySelectorAll('button').length).toBe(2);

    component.changeLanguage('ar');
    expect(component.i18n.current()).toBe('ar');
    expect(alert.show).toHaveBeenCalledWith('تم تحديث اللغة.');

    // Clicking the already-active language does not announce again.
    alert.show.calls.reset();
    component.changeLanguage('ar');
    expect(alert.show).not.toHaveBeenCalled();
  });
});

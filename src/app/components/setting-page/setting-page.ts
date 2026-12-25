import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AlertService } from '../../shared/alert-service';
import { Firebase } from '../../shared/firebase';
import { AppLanguage, LanguageService } from '../../shared/language.service';
import { ThemeService } from '../../shared/theme.service';
import { WishlistService } from '../../shared/wishlist-service';
import { IconComponent } from '../icon/icon';

@Component({
  selector: 'app-setting-page',
  imports: [RouterLink, IconComponent],
  templateUrl: './setting-page.html',
  styleUrls: ['./setting-page.css'],
})
export class SettingPage implements OnInit {
  public i18n = inject(LanguageService);
  public theme = inject(ThemeService);
  private firebaseService = inject(Firebase);
  private wishlistService = inject(WishlistService);
  private alertService = inject(AlertService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  displayName = '';
  email = '';
  wishlistCount = 0;
  isLoggingOut = false;

  get isDarkMode(): boolean {
    return this.theme.isDark();
  }

  ngOnInit(): void {
    this.wishlistCount = this.wishlistService.getWishlistCount();

    this.firebaseService
      .watchAuthState()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
        if (user) {
          this.displayName = user.displayName || user.email?.split('@')[0] || '';
          this.email = user.email ?? '';
        }
      });

    this.wishlistService
      .getWishlistCountObservable()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((count) => {
        this.wishlistCount = count;
      });
  }

  wishlistCountText(): string {
    return this.wishlistCount === 1
      ? this.i18n.t('movieCountOne')
      : this.i18n.t('movieCountMany', { count: this.wishlistCount });
  }

  setTheme(isDark: boolean): void {
    this.theme.setDarkMode(isDark);
  }

  changeLanguage(lang: AppLanguage): void {
    if (lang === this.i18n.current()) {
      return;
    }
    this.i18n.setLanguage(lang);
    // Read the message after switching so it appears in the new language.
    this.alertService.show(this.i18n.t('languageUpdated'));
  }

  async logout(): Promise<void> {
    if (this.isLoggingOut) {
      return;
    }
    this.isLoggingOut = true;
    try {
      await this.firebaseService.logoutUser();
    } catch {
      // Local state is cleared below either way.
    }
    localStorage.removeItem('currentUser');
    this.wishlistService.setCurrentUserId(null);
    this.router.navigate(['/home']);
  }
}

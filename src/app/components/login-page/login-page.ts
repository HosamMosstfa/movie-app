import { Component, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AlertService } from '../../shared/alert-service';
import { Firebase, authErrorMessage } from '../../shared/firebase';
import { AppLanguage, LanguageService } from '../../shared/language.service';
import { ThemeService } from '../../shared/theme.service';
import { WishlistService } from '../../shared/wishlist-service';
import { IconComponent } from '../icon/icon';

type LoginModal = 'verify' | 'forgot';

@Component({
  selector: 'app-login-page',
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './login-page.html',
  styleUrls: ['./login-page.css'],
})
export class LoginPage {
  public i18n = inject(LanguageService);
  public theme = inject(ThemeService);
  private firebaseService = inject(Firebase);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private alertService = inject(AlertService);
  private wishlistService = inject(WishlistService);

  @ViewChild('modalPanel') private modalPanel?: ElementRef<HTMLElement>;

  emailAddress = '';
  Password = '';
  emailReset = '';
  isSubmitting = false;
  isResending = false;
  isSendingReset = false;
  activeModal: LoginModal | null = null;

  private triggerElement: HTMLElement | null = null;

  setLanguage(lang: AppLanguage): void {
    this.i18n.setLanguage(lang);
  }

  toggleTheme(): void {
    this.theme.toggleDarkMode();
  }

  async submitLogin(): Promise<void> {
    if (this.isSubmitting || !this.emailAddress || !this.Password) {
      return;
    }

    this.isSubmitting = true;
    try {
      const user = await this.firebaseService.loginUser(this.emailAddress.trim(), this.Password);

      if (user === 'NotVerified') {
        this.openModal('verify');
        return;
      }

      if (user) {
        const userData = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || this.emailAddress.split('@')[0],
        };
        localStorage.setItem('currentUser', JSON.stringify(userData));

        this.wishlistService.setCurrentUserId(user.uid);
        const wishlist = await this.firebaseService.getUserWishlist(user.uid);
        if (wishlist.length > 0) {
          await this.wishlistService.loadWishlistFromArray(wishlist, false);
        } else {
          await this.wishlistService.clearWishlist(false);
        }

        this.alertService.show(this.i18n.t('loginSuccessful'));
        this.router.navigateByUrl(this.safeReturnUrl());
      }
    } catch (error) {
      this.alertService.error(authErrorMessage(error, (key) => this.i18n.t(key)));
    } finally {
      this.isSubmitting = false;
    }
  }

  navigateToRegister(): void {
    this.router.navigateByUrl('/register');
  }

  async resendVerification(): Promise<void> {
    if (this.isResending) {
      return;
    }
    this.isResending = true;
    try {
      await this.firebaseService.sendVerificationEmail();
      this.closeModal();
      this.alertService.show(this.i18n.t('verificationSent'));
    } catch {
      this.alertService.error(this.i18n.t('verificationFailed'));
    } finally {
      this.isResending = false;
    }
  }

  openForgotPasswordModal(): void {
    if (!this.emailReset.trim() && this.emailAddress.trim()) {
      this.emailReset = this.emailAddress.trim();
    }
    this.openModal('forgot');
  }

  async confirmResetPassword(): Promise<void> {
    if (this.isSendingReset) {
      return;
    }
    if (!this.emailReset.trim()) {
      this.alertService.warning(this.i18n.t('enterEmail'));
      return;
    }

    this.isSendingReset = true;
    try {
      await this.firebaseService.sendPasswordReset(this.emailReset.trim());
      this.closeModal();
      this.alertService.show(this.i18n.t('resetSent'));
    } catch {
      this.alertService.error(this.i18n.t('resetFailed'));
    } finally {
      this.isSendingReset = false;
    }
  }

  closeModal(): void {
    if (!this.activeModal) {
      return;
    }
    this.activeModal = null;
    this.triggerElement?.focus();
    this.triggerElement = null;
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeModal();
  }

  private openModal(modal: LoginModal): void {
    this.triggerElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.activeModal = modal;
    // Wait for the @if block to render, then move focus into the dialog:
    // the reset email field when there is one, otherwise the panel itself.
    setTimeout(() => {
      const panel = this.modalPanel?.nativeElement;
      const autofocus = panel?.querySelector<HTMLElement>('[data-autofocus]');
      (autofocus ?? panel)?.focus();
    });
  }

  private safeReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    // Only allow internal paths, never an external redirect.
    if (returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')) {
      return returnUrl;
    }
    return '/home';
  }
}

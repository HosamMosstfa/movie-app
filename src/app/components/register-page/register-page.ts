import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AlertService } from '../../shared/alert-service';
import { Firebase, authErrorMessage } from '../../shared/firebase';
import { AppLanguage, LanguageService } from '../../shared/language.service';
import { ThemeService } from '../../shared/theme.service';
import { IconComponent } from '../icon/icon';

@Component({
  selector: 'app-register-page',
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './register-page.html',
  styleUrls: ['./register-page.css'],
})
export class RegisterPage {
  public i18n = inject(LanguageService);
  public theme = inject(ThemeService);
  private firebaseService = inject(Firebase);
  private router = inject(Router);
  private alertService = inject(AlertService);

  username = '';
  emailAddress = '';
  Password = '';
  confirmPassword = '';
  isSubmitting = false;

  setLanguage(lang: AppLanguage): void {
    this.i18n.setLanguage(lang);
  }

  toggleTheme(): void {
    this.theme.toggleDarkMode();
  }

  navigateToLogin(): void {
    this.router.navigateByUrl('/login');
  }

  async submitRegister(): Promise<void> {
    if (this.isSubmitting) {
      return;
    }

    if (!this.username.trim() || !this.emailAddress.trim() || !this.Password) {
      this.alertService.warning(this.i18n.t('fillRequired'));
      return;
    }

    if (this.Password !== this.confirmPassword) {
      this.alertService.error(this.i18n.t('passwordsDoNotMatch'));
      return;
    }

    this.isSubmitting = true;
    try {
      await this.firebaseService.registerUser(
        this.username.trim(),
        this.emailAddress.trim(),
        this.Password,
      );

      this.alertService.show(this.i18n.t('registrationSuccessful'));
      this.router.navigateByUrl('/login');
    } catch (error) {
      this.alertService.error(authErrorMessage(error, (key) => this.i18n.t(key)));
    } finally {
      this.isSubmitting = false;
    }
  }
}

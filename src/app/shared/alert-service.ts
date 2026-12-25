import { Injectable, inject } from '@angular/core';
import { LanguageService } from './language.service';

type AlertType = 'success' | 'error' | 'warning' | 'info';

@Injectable({ providedIn: 'root' })
export class AlertService {
  private i18n = inject(LanguageService);
  private hideTimer?: ReturnType<typeof setTimeout>;

  show(message: string, duration = 3400): void { this.display(message, 'success', duration); }
  error(message: string, duration = 5200): void { this.display(message, 'error', duration); }
  warning(message: string, duration = 4400): void { this.display(message, 'warning', duration); }
  info(message: string, duration = 3400): void { this.display(message, 'info', duration); }

  private display(message: string, type: AlertType, duration: number): void {
    if (typeof document === 'undefined' || !document.body) return;
    if (this.hideTimer) clearTimeout(this.hideTimer);
    document.getElementById('custom-alert')?.remove();

    const alert = document.createElement('div');
    alert.id = 'custom-alert';
    alert.className = `custom-alert alert-${type}`;
    alert.setAttribute('role', type === 'error' ? 'alert' : 'status');
    alert.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');

    const text = document.createElement('span');
    text.textContent = message;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'close-btn';
    close.setAttribute('aria-label', this.i18n.t('close'));
    close.textContent = '×';
    close.addEventListener('click', () => {
      if (this.hideTimer) clearTimeout(this.hideTimer);
      alert.remove();
    });
    alert.append(text, close);
    document.body.appendChild(alert);
    this.hideTimer = setTimeout(() => alert.remove(), duration);
  }
}

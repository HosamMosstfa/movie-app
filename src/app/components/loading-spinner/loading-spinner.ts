import { Component, Input, inject } from '@angular/core';
import { LanguageService } from '../../shared/language.service';

@Component({
  selector: 'app-loading-spinner',
  template: `
    @if (isLoading) {
      <div class="loading-overlay" role="status" aria-live="polite">
        <div class="loading-card">
          <span class="loading-ring" aria-hidden="true"></span>
          <p class="loading-text">{{ message || i18n.t('loading') }}</p>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .loading-overlay {
        position: fixed;
        inset: 0;
        z-index: 1500;
        display: grid;
        place-items: center;
        padding: 20px;
        background: color-mix(in srgb, var(--bg) 72%, transparent);
        -webkit-backdrop-filter: blur(6px);
        backdrop-filter: blur(6px);
      }

      .loading-card {
        display: grid;
        justify-items: center;
        gap: 16px;
        min-width: min(240px, 100%);
        padding: 32px 36px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface);
        box-shadow: var(--shadow);
        text-align: center;
      }

      .loading-ring {
        width: 42px;
        height: 42px;
        border: 3px solid var(--line);
        border-top-color: var(--accent);
        border-radius: 50%;
        animation: loading-spin 0.75s linear infinite;
      }

      .loading-text {
        margin: 0;
        color: var(--muted);
        font-weight: 650;
      }

      @keyframes loading-spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class LoadingSpinnerComponent {
  public i18n = inject(LanguageService);
  @Input() isLoading = false;
  /** Optional override; when omitted the translated loading message is shown. */
  @Input() message?: string;
}

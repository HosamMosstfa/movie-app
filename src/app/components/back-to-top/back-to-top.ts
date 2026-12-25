import { Component, HostListener, OnInit, inject } from '@angular/core';
import { LanguageService } from '../../shared/language.service';
import { IconComponent } from '../icon/icon';

@Component({
  selector: 'app-back-to-top',
  imports: [IconComponent],
  template: `
    @if (isVisible) {
      <button
        type="button"
        class="back-to-top"
        [attr.aria-label]="i18n.t('backToTop')"
        [title]="i18n.t('backToTop')"
        (click)="scrollToTop()"
      >
        <app-icon name="arrow-up" />
      </button>
    }
  `,
  styles: [
    `
      .back-to-top {
        position: fixed;
        inset-block-end: 24px;
        inset-inline-end: 24px;
        z-index: 900;
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        border: 1px solid var(--line-strong);
        border-radius: 50%;
        background: var(--surface);
        color: var(--text);
        font-size: 20px;
        box-shadow: var(--shadow-sm);
        transition: background 0.18s, border-color 0.18s, color 0.18s, transform 0.18s;
        animation: back-to-top-in 0.22s ease-out;
      }

      .back-to-top:hover {
        background: var(--accent);
        border-color: var(--accent);
        color: var(--on-accent);
        transform: translateY(-2px);
      }

      .back-to-top:active {
        transform: translateY(0);
      }

      @keyframes back-to-top-in {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
      }

      @media (max-width: 640px) {
        .back-to-top {
          inset-block-end: 18px;
          inset-inline-end: 18px;
          width: 44px;
          height: 44px;
        }
      }
    `,
  ],
})
export class BackToTopComponent implements OnInit {
  public i18n = inject(LanguageService);
  isVisible = false;

  ngOnInit(): void {
    this.onScroll();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.isVisible = window.scrollY > 300;
  }

  scrollToTop(): void {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
}

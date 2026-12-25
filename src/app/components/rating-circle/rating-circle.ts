import { Component, Input, inject } from '@angular/core';
import { LanguageService } from '../../shared/language.service';

const CIRCUMFERENCE = 2 * Math.PI * 42;

@Component({
  selector: 'app-rating-circle',
  template: `
    <div
      class="rating-circle"
      role="img"
      [style.width.px]="size"
      [style.height.px]="size"
      [attr.aria-label]="i18n.t('ratingOutOf', { rating: displayRating })"
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle class="track" cx="50" cy="50" r="42" />
        <circle
          class="progress"
          cx="50"
          cy="50"
          r="42"
          [style.stroke]="strokeColor"
          [style.stroke-dasharray]="circumference"
          [style.stroke-dashoffset]="strokeDashoffset"
        />
      </svg>
      <span class="rating-value" aria-hidden="true">{{ displayRating }}</span>
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }

      .rating-circle {
        position: relative;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: var(--surface);
        box-shadow: var(--shadow-sm);
      }

      svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }

      .track {
        fill: none;
        stroke: var(--line);
        stroke-width: 7;
      }

      .progress {
        fill: none;
        stroke-width: 7;
        stroke-linecap: round;
        transform: rotate(-90deg);
        transform-origin: 50% 50%;
        transition: stroke-dashoffset 0.5s ease, stroke 0.3s ease;
      }

      .rating-value {
        position: relative;
        color: var(--text);
        font-size: 0.92rem;
        font-weight: 850;
        line-height: 1;
      }
    `,
  ],
})
export class RatingCircleComponent {
  public i18n = inject(LanguageService);
  @Input() rating = 0;
  @Input() maxRating = 10;
  @Input() size = 52;

  readonly circumference = CIRCUMFERENCE;

  get displayRating(): string {
    return this.i18n.formatRating(this.clampedRating);
  }

  get strokeDashoffset(): number {
    return CIRCUMFERENCE * (1 - this.fraction);
  }

  get strokeColor(): string {
    if (this.fraction >= 0.7) return 'var(--success)';
    if (this.fraction >= 0.5) return 'var(--amber)';
    return 'var(--accent)';
  }

  private get safeMax(): number {
    return Number.isFinite(this.maxRating) && this.maxRating > 0 ? this.maxRating : 10;
  }

  private get clampedRating(): number {
    if (!Number.isFinite(this.rating)) return 0;
    return Math.min(Math.max(this.rating, 0), this.safeMax);
  }

  private get fraction(): number {
    return this.clampedRating / this.safeMax;
  }
}

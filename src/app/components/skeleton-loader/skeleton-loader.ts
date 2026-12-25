import { Component, Input, inject } from '@angular/core';
import { LanguageService } from '../../shared/language.service';

@Component({
  selector: 'app-skeleton-loader',
  template: `
    <div class="skeleton-grid" role="status" [attr.aria-label]="i18n.t('loading')">
      @for (item of items; track item) {
        <div class="skeleton-item" aria-hidden="true">
          <div class="bone skeleton-poster"></div>
          <div class="bone skeleton-line"></div>
          <div class="bone skeleton-line short"></div>
        </div>
      }
    </div>
  `,
  styles: [':host { display: block; }'],
})
export class SkeletonLoaderComponent {
  public i18n = inject(LanguageService);
  @Input() count = 8;

  get items(): number[] {
    return Array.from({ length: Math.max(0, Math.floor(this.count) || 0) }, (_, index) => index);
  }
}

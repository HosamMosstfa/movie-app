import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { BackToTopComponent } from './components/back-to-top/back-to-top';
import { Footer } from './components/footer/footer';
import { Header } from './components/header/header';
import { LanguageService } from './shared/language.service';
import { ThemeService } from './shared/theme.service';
import { TranslationKey } from './shared/translations';

const TITLE_KEYS: Record<string, TranslationKey> = {
  '/home': 'titleHome',
  '/wishlist': 'titleWishlist',
  '/login': 'titleLogin',
  '/register': 'titleRegister',
  '/setting': 'titleSettings',
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, BackToTopComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App implements OnInit {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  public i18n = inject(LanguageService);
  private themeService = inject(ThemeService);
  showLayout = true;
  private currentPath = '/home';

  ngOnInit(): void {
    void this.themeService;
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        this.currentPath = event.urlAfterRedirects.split('?')[0];
        this.showLayout = this.currentPath !== '/login' && this.currentPath !== '/register';
        this.updateTitle();
      });
    this.i18n.language$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.updateTitle());
  }

  private updateTitle(): void {
    const key = this.currentPath.startsWith('/details/')
      ? 'titleDetails'
      : TITLE_KEYS[this.currentPath] ?? 'titleNotFound';
    document.title = this.i18n.t(key);
  }
}

import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { Firebase } from '../../shared/firebase';
import { LanguageService } from '../../shared/language.service';
import { ThemeService } from '../../shared/theme.service';
import { WishlistService } from '../../shared/wishlist-service';
import { IconComponent } from '../icon/icon';

interface CurrentUser {
  uid: string;
  email: string | null;
  displayName: string;
}

@Component({
  selector: 'app-header',
  imports: [RouterLink, IconComponent],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
})
export class Header implements OnInit {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private host = inject(ElementRef<HTMLElement>);
  private firebaseService = inject(Firebase);
  public i18n = inject(LanguageService);
  public theme = inject(ThemeService);
  public wishlistService = inject(WishlistService);

  @ViewChild('accountButton') private accountButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('mobileButton') private mobileButton?: ElementRef<HTMLButtonElement>;

  currentUser: CurrentUser | null = null;
  wishlistCount = 0;
  accountOpen = false;
  mobileOpen = false;
  private readonly currentUrl = signal(this.router.url);

  ngOnInit(): void {
    // Show the saved name right away; the auth listener corrects it below.
    try {
      const saved = localStorage.getItem('currentUser');
      const parsed = saved ? (JSON.parse(saved) as Partial<CurrentUser>) : null;
      this.currentUser =
        parsed && typeof parsed.uid === 'string'
          ? { uid: parsed.uid, email: parsed.email ?? null, displayName: parsed.displayName ?? '' }
          : null;
    } catch {
      this.currentUser = null;
    }

    this.firebaseService
      .watchAuthState()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
        if (user && user.emailVerified) {
          this.currentUser = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0] || '',
          };
          localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
          this.wishlistService.setCurrentUserId(user.uid);
        } else if (user === null) {
          this.currentUser = null;
          this.accountOpen = false;
          localStorage.removeItem('currentUser');
          this.wishlistService.setCurrentUserId(null);
        }
      });

    this.wishlistService
      .getWishlistCountObservable()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((count) => {
        this.wishlistCount = count;
      });
    this.wishlistCount = this.wishlistService.getWishlistCount();

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.currentUrl.set(event.urlAfterRedirects);
        this.closeMenus();
      });
  }

  isActive(path: string): boolean {
    const url = this.currentUrl().split(/[?#]/)[0];
    if (path === '/home') return url === '/home' || url === '/' || url.startsWith('/details/');
    return url === path;
  }

  get displayName(): string {
    return this.currentUser?.displayName || this.i18n.t('account');
  }

  get avatarInitial(): string {
    return this.displayName.trim().charAt(0).toUpperCase();
  }

  toggleAccount(): void {
    this.accountOpen = !this.accountOpen;
  }

  toggleMobile(): void {
    this.mobileOpen = !this.mobileOpen;
    if (this.mobileOpen) this.accountOpen = false;
  }

  closeMenus(): void {
    this.accountOpen = false;
    this.mobileOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (!target) return;
    if (this.accountOpen && !target.closest?.('[data-account-menu]')) {
      this.accountOpen = false;
    }
    if (this.mobileOpen && !this.host.nativeElement.contains(target)) {
      this.mobileOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.accountOpen) {
      this.accountOpen = false;
      this.accountButton?.nativeElement.focus();
    } else if (this.mobileOpen) {
      this.mobileOpen = false;
      this.mobileButton?.nativeElement.focus();
    }
  }

  async logout(): Promise<void> {
    this.closeMenus();
    try {
      await this.firebaseService.logoutUser();
    } catch {
      // Local state is cleared below either way.
    }
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    this.wishlistService.setCurrentUserId(null);
    this.router.navigate(['/home']);
  }

  navigateToWishlist(): void {
    this.closeMenus();
    if (!this.wishlistService.getCurrentUserId()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/wishlist' } });
      return;
    }
    this.router.navigate(['/wishlist']);
  }
}

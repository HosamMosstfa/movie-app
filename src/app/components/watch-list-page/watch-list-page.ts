import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { IWishlistMovie } from '../../models/wishlist-movie';
import { AlertService } from '../../shared/alert-service';
import { LanguageService } from '../../shared/language.service';
import { WishlistService } from '../../shared/wishlist-service';
import { IconComponent } from '../icon/icon';

@Component({
  selector: 'app-watch-list-page',
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './watch-list-page.html',
  styleUrls: ['./watch-list-page.css'],
})
export class WatchListPage implements OnInit {
  private wishlistService = inject(WishlistService);
  private router = inject(Router);
  private alertService = inject(AlertService);
  private destroyRef = inject(DestroyRef);
  public i18n = inject(LanguageService);

  @ViewChild('clearAllBtn') private clearAllBtn?: ElementRef<HTMLButtonElement>;
  @ViewChild('cancelClearBtn') private cancelClearBtn?: ElementRef<HTMLButtonElement>;

  wishlistMovies: IWishlistMovie[] = [];
  confirmClearOpen = false;

  ngOnInit(): void {
    if (!this.wishlistService.getCurrentUserId()) {
      this.alertService.error(this.i18n.t('pleaseLoginFirst'));
      this.router.navigate(['/login']);
      return;
    }

    this.wishlistService
      .getWishlistObservable()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((movies) => {
        this.wishlistMovies = movies;
      });

    this.wishlistMovies = this.wishlistService.getWishlist();
  }

  async removeFromWishlist(movieId: number): Promise<void> {
    await this.wishlistService.removeFromWishlist(movieId);
  }

  navigateToDetails(movieId: number): void {
    this.router.navigate(['/details', movieId]);
  }

  clearAllWishlist(): void {
    this.confirmClearOpen = true;
    setTimeout(() => this.cancelClearBtn?.nativeElement.focus());
  }

  cancelClearAll(): void {
    this.confirmClearOpen = false;
    setTimeout(() => this.clearAllBtn?.nativeElement.focus());
  }

  async confirmClearAllWishlist(): Promise<void> {
    this.confirmClearOpen = false;
    await this.wishlistService.clearWishlist(true);
  }

  trackByMovieId(_index: number, movie: IWishlistMovie): number {
    return movie.id;
  }

  posterUrl(movie: IWishlistMovie): string {
    return movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'no-poster.svg';
  }

  countLabel(): string {
    return this.wishlistMovies.length === 1
      ? this.i18n.t('movieCountOne')
      : this.i18n.t('movieCountMany', { count: this.wishlistMovies.length });
  }

  ratingLabel(movie: IWishlistMovie): string {
    return this.i18n.t('ratingOutOf', { rating: this.i18n.formatRating(movie.vote_average ?? 0) });
  }
}

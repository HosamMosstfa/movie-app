import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { skip } from 'rxjs';
import { Movie } from '../../models/imovie-pagination';
import { IWishlistMovie } from '../../models/wishlist-movie';
import { AlertService } from '../../shared/alert-service';
import { LanguageService } from '../../shared/language.service';
import { MovieService } from '../../shared/movie-service';
import { TranslationKey, translations } from '../../shared/translations';
import { WishlistService } from '../../shared/wishlist-service';
import { IconComponent } from '../icon/icon';

type ListMovie = IWishlistMovie & { genre_ids?: number[]; backdrop_path?: string | null };

@Component({
  selector: 'app-home-page',
  imports: [CommonModule, FormsModule, RouterLink, IconComponent],
  templateUrl: './home-page.html',
  styleUrls: ['./home-page.css'],
})
export class HomePage implements OnInit {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  public movies = inject(MovieService);
  public wishlistService = inject(WishlistService);
  public alertService = inject(AlertService);
  public i18n = inject(LanguageService);

  currentPage = 1;
  totalPages = 1;
  totalResults = 0;
  searchQuery = '';
  isSearching = false;

  isFiltering = false;
  selectedGenres: number[] = [];
  selectedSortBy = 'popularity.desc';
  minRating = 0;

  featured: Movie | null = null;
  private genreNames = new Map<number, string>();

  readonly sortOptions: { labelKey: TranslationKey; value: string }[] = [
    { labelKey: 'sortPopularity', value: 'popularity.desc' },
    { labelKey: 'sortRating', value: 'vote_average.desc' },
    { labelKey: 'sortRelease', value: 'release_date.desc' },
  ];
  readonly ratingOptions = [0, 6, 7, 8, 9];
  readonly skeletonItems = Array.from({ length: 10 }, (_, i) => i);

  get isDefaultView(): boolean {
    return !this.isSearching && !this.isFiltering && this.currentPage === 1;
  }

  get hasActiveFilters(): boolean {
    return this.isFiltering || this.selectedGenres.length > 0 || this.minRating > 0;
  }

  ngOnInit(): void {
    const lang = this.i18n.getCurrentLanguage();
    this.movies.loadGenres(lang);
    this.movies.setNowPlayingWithLanguage(1, lang);

    this.movies.genres$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      this.genreNames = new Map((data?.genres ?? []).map((g) => [g.id, g.name]));
    });

    this.movies.nowPlaying$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      if (!this.isSearching && !this.isFiltering && data) {
        this.totalPages = Math.max(1, Math.min(data.total_pages, 500));
        this.totalResults = data.total_results ?? data.results.length;
        const first = data.results[0];
        this.featured = first?.backdrop_path ? first : null;
      }
    });

    this.movies.filteredMovies$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      if (this.isFiltering && data) {
        this.totalPages = Math.max(1, Math.min(data.total_pages, 500));
        this.totalResults = data.total_results ?? data.results.length;
      }
    });

    this.movies.AllMovieByName$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      if (this.isSearching && data) {
        this.totalPages = Math.max(1, Math.min(data.total_pages, 500));
        this.totalResults = data.total_results ?? data.results.length;
      }
    });

    this.i18n.language$
      .pipe(skip(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((newLang) => {
        this.movies.loadGenres(newLang);
        this.reloadCurrentView(newLang);
      });
  }

  reloadCurrentView(lang: string = this.i18n.getCurrentLanguage()): void {
    if (this.isSearching && this.searchQuery.trim()) {
      this.movies.setAllMovieByName(this.searchQuery, this.currentPage, lang);
    } else if (this.isFiltering) {
      this.movies.setDiscoverMovies(
        this.currentPage,
        lang,
        this.selectedSortBy,
        this.selectedGenres.length > 0 ? this.selectedGenres : undefined,
        this.minRating > 0 ? this.minRating : undefined,
      );
    } else {
      this.movies.setNowPlayingWithLanguage(this.currentPage, lang);
    }
  }

  loadNowPlaying(page: number): void {
    this.currentPage = page;
    this.isSearching = false;
    this.isFiltering = false;
    this.movies.setNowPlayingWithLanguage(page, this.i18n.getCurrentLanguage());
  }

  applyFiltersAndSort(): void {
    this.isFiltering = true;
    this.isSearching = false;
    this.currentPage = 1;
    this.movies.setDiscoverMovies(
      1,
      this.i18n.getCurrentLanguage(),
      this.selectedSortBy,
      this.selectedGenres.length > 0 ? this.selectedGenres : undefined,
      this.minRating > 0 ? this.minRating : undefined,
    );
  }

  toggleGenre(genreId: number): void {
    const index = this.selectedGenres.indexOf(genreId);
    if (index > -1) {
      this.selectedGenres.splice(index, 1);
    } else {
      this.selectedGenres.push(genreId);
    }
    this.applyFiltersAndSort();
  }

  changeSortBy(sortBy: string): void {
    this.selectedSortBy = sortBy;
    this.applyFiltersAndSort();
  }

  changeMinRating(rating: number): void {
    this.minRating = Number(rating);
    this.applyFiltersAndSort();
  }

  clearFilters(): void {
    this.selectedGenres = [];
    this.selectedSortBy = 'popularity.desc';
    this.minRating = 0;
    this.isFiltering = false;
    this.loadNowPlaying(1);
  }

  searchMovies(name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.searchQuery = trimmed;
    this.isSearching = true;
    this.isFiltering = false;
    this.currentPage = 1;
    this.movies.setAllMovieByName(trimmed, 1, this.i18n.getCurrentLanguage());
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.isSearching = false;
    this.currentPage = 1;
    this.movies.setNowPlayingWithLanguage(1, this.i18n.getCurrentLanguage());
  }

  getPageNumbers(): number[] {
    const maxPagesToShow = 10;
    const pages: number[] = [];
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    const endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);
    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    for (let i = startPage; i <= endPage; i++) pages.push(i);
    return pages;
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.reloadCurrentView(this.i18n.getCurrentLanguage());
  }

  navigateToDetails(movieId: number): void {
    this.router.navigate(['/details', movieId]);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) this.goToPage(this.currentPage + 1);
  }

  prevPage(): void {
    if (this.currentPage > 1) this.goToPage(this.currentPage - 1);
  }

  async toggleWishlist(movie: IWishlistMovie): Promise<void> {
    if (!this.wishlistService.getCurrentUserId()) {
      this.alertService.warning(this.i18n.t('pleaseLoginFirst'));
      return;
    }
    await this.wishlistService.toggleWishlist(movie);
  }

  isInWishlist(movieId: number): boolean {
    return this.wishlistService.isInWishlist(movieId);
  }

  trackByMovieId(_index: number, movie: IWishlistMovie): number {
    return movie.id;
  }

  posterUrl(movie: ListMovie): string {
    return movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'no-poster.svg';
  }

  backdropUrl(movie: ListMovie): string {
    return movie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : '';
  }

  genreNamesFor(movie: ListMovie): string {
    return (movie.genre_ids ?? [])
      .map((id) => this.genreNames.get(id))
      .filter((name): name is string => !!name)
      .slice(0, 3)
      .join(' · ');
  }

  ratingLabel(movie: ListMovie): string {
    return this.i18n.t('ratingOutOf', { rating: this.i18n.formatRating(movie.vote_average ?? 0) });
  }

  countLabel(): string {
    return this.totalResults === 1
      ? this.i18n.t('movieCountOne')
      : this.i18n.t('movieCountMany', { count: this.totalResults });
  }

  errorText(error: string): string {
    return error in translations.en
      ? this.i18n.t(error as TranslationKey)
      : this.i18n.t('loadMoviesError');
  }
}

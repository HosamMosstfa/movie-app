import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { skip } from 'rxjs';
import { IMovieDetails } from '../../models/imovie-details';
import { IVideo, IVideoResponse } from '../../models/ivideo';
import { IWishlistMovie } from '../../models/wishlist-movie';
import { AlertService } from '../../shared/alert-service';
import { LanguageService } from '../../shared/language.service';
import { MovieService } from '../../shared/movie-service';
import { TranslationKey, translations } from '../../shared/translations';
import { WishlistService } from '../../shared/wishlist-service';
import { IconComponent } from '../icon/icon';

type ListMovie = IWishlistMovie & { genre_ids?: number[] };

@Component({
  selector: 'app-details-page',
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './details-page.html',
  styleUrls: ['./details-page.css'],
})
export class DetailsPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private sanitizer = inject(DomSanitizer);
  public i18n = inject(LanguageService);
  public movies = inject(MovieService);
  public wishlistService = inject(WishlistService);
  private alertService = inject(AlertService);

  movieId = 0;
  invalidId = false;
  officialTrailer: IVideo | null = null;
  trailerUrl: SafeResourceUrl | null = null;
  allVideos: IVideo[] = [];
  loadingTrailer = false;
  private genreNames = new Map<number, string>();

  ngOnInit(): void {
    this.movies.genres$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      this.genreNames = new Map((data?.genres ?? []).map((g) => [g.id, g.name]));
    });

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      this.movieId = Number.isInteger(id) && id > 0 ? id : 0;
      this.invalidId = this.movieId === 0;
      if (this.movieId) {
        this.loadMovieContent(this.i18n.getCurrentLanguage());
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    this.i18n.language$
      .pipe(skip(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((newLang) => {
        if (this.movieId) this.loadMovieContent(newLang);
      });
  }

  loadMovieContent(lang: string = this.i18n.getCurrentLanguage()): void {
    this.movies.loadGenres(lang);
    this.movies.setmovieDetails(this.movieId, lang);
    this.movies.setMovieRecommendation(this.movieId, lang);
    this.loadTrailers(lang, true);
  }

  loadTrailers(lang?: string, allowFallback = true): void {
    this.loadingTrailer = true;
    this.officialTrailer = null;
    this.trailerUrl = null;
    this.allVideos = [];

    const activeLang = lang || this.i18n.getCurrentLanguage();

    this.movies
      .getMovieVideos(this.movieId, activeLang)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: IVideoResponse) => {
          const results = response?.results || [];
          this.allVideos = results;

          let trailer = results.find(
            (v: IVideo) => v.type === 'Trailer' && v.official && v.site === 'YouTube',
          );
          if (!trailer) {
            trailer = results.find((v: IVideo) => v.type === 'Trailer' && v.site === 'YouTube');
          }

          if (trailer) {
            this.officialTrailer = trailer;
            this.trailerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
              `https://www.youtube.com/embed/${trailer.key}?autoplay=0&rel=0`,
            );
            this.loadingTrailer = false;
            return;
          }

          if (allowFallback && activeLang !== 'en') {
            this.loadTrailers('en', false);
            return;
          }
          this.loadingTrailer = false;
        },
        error: () => {
          this.loadingTrailer = false;
        },
      });
  }

  navigateToMovie(movieId: number): void {
    this.router.navigate(['/details', movieId]);
  }

  scrollToTrailer(): void {
    document.getElementById('trailer-section')?.scrollIntoView({ behavior: 'smooth' });
  }

  async onToggleWishlist(movie: IWishlistMovie): Promise<void> {
    if (!this.wishlistService.getCurrentUserId()) {
      this.alertService.warning(this.i18n.t('pleaseLoginFirst'));
      return;
    }
    await this.wishlistService.toggleWishlist(movie);
  }

  isInWishlist(movieId: number): boolean {
    return this.wishlistService.isInWishlist(movieId);
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  trackByMovieId(_index: number, movie: IWishlistMovie): number {
    return movie.id;
  }

  posterUrl(movie: ListMovie): string {
    return movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'no-poster.svg';
  }

  backdropUrl(movie: IMovieDetails): string {
    return movie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : '';
  }

  genreNamesFor(movie: ListMovie): string {
    return (movie.genre_ids ?? [])
      .map((id) => this.genreNames.get(id))
      .filter((name): name is string => !!name)
      .slice(0, 3)
      .join(' · ');
  }

  detailsGenres(movie: IMovieDetails): string {
    return (movie.genres ?? []).map((g) => g.name).join(' · ');
  }

  spokenLanguages(movie: IMovieDetails): string {
    const names = (movie.spoken_languages ?? [])
      .map((lang) => lang.name || lang.english_name)
      .filter(Boolean);
    return names.length ? names.join(' · ') : this.i18n.t('notAvailable');
  }

  ratingLabel(movie: ListMovie): string {
    return this.i18n.t('ratingOutOf', { rating: this.i18n.formatRating(movie.vote_average ?? 0) });
  }

  errorText(error: string): string {
    return error in translations.en
      ? this.i18n.t(error as TranslationKey)
      : this.i18n.t('loadMoviesError');
  }
}

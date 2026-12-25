import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { IGenreResponse } from '../models/igenre';
import { IMovieByName } from '../models/imovie-by-name';
import { IMovieDetails } from '../models/imovie-details';
import { ImoviePagination } from '../models/imovie-pagination';
import { IMovieRecommendations } from '../models/imovie-recommendations';
import { IVideoResponse } from '../models/ivideo';
import { ApiService } from './api-service';

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private moviePaginationSubject = new BehaviorSubject<ImoviePagination | null>(null);
  private movieDetailsSubject = new BehaviorSubject<IMovieDetails | null>(null);
  private allMovieByNameSubject = new BehaviorSubject<IMovieByName | null>(null);
  private movieRecommendationSubject = new BehaviorSubject<IMovieRecommendations | null>(null);
  private filteredMoviesSubject = new BehaviorSubject<ImoviePagination | null>(null);
  private genresSubject = new BehaviorSubject<IGenreResponse>({ genres: [] });
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  moviePagination$: Observable<ImoviePagination | null> =
    this.moviePaginationSubject.asObservable();
  movieDetails$: Observable<IMovieDetails | null> = this.movieDetailsSubject.asObservable();
  AllMovieByName$: Observable<IMovieByName | null> = this.allMovieByNameSubject.asObservable();
  MovieRecommendation$: Observable<IMovieRecommendations | null> =
    this.movieRecommendationSubject.asObservable();
  filteredMovies$: Observable<ImoviePagination | null> = this.filteredMoviesSubject.asObservable();
  genres$: Observable<IGenreResponse> = this.genresSubject.asObservable();
  loading$: Observable<boolean> = this.loadingSubject.asObservable();
  error$: Observable<string | null> = this.errorSubject.asObservable();

  // One counter per stream, so a slow earlier request cannot overwrite a
  // newer result when the user searches, filters or changes language fast.
  private requestIds = new Map<string, number>();
  private pendingRequests = 0;

  constructor(private api: ApiService) {}

  get nowPlaying$(): Observable<ImoviePagination | null> {
    return this.moviePagination$;
  }

  setPagination(pageId: number, lang?: string): void {
    this.load('nowPlaying', this.api.getNowPlayingMovies(pageId, lang), (data) =>
      this.moviePaginationSubject.next(data),
    );
  }

  setNowPlayingWithLanguage(page: number, lang?: string): void {
    this.setPagination(page, lang);
  }

  setmovieDetails(id: number, lang?: string): void {
    this.movieDetailsSubject.next(null);
    this.load('details', this.api.getMovieById(id, lang), (data) =>
      this.movieDetailsSubject.next(data),
    );
  }

  setAllMovieByName(name: string, page: number = 1, lang?: string): void {
    this.load('search', this.api.getMovieByName(name, page, lang), (data) =>
      this.allMovieByNameSubject.next(data),
    );
  }

  setMovieRecommendation(id: number, lang?: string): void {
    this.movieRecommendationSubject.next(null);
    this.load('recommendations', this.api.getMovieRecommendation(id, lang), (data) =>
      this.movieRecommendationSubject.next(data),
    );
  }

  getMovieVideos(id: number, lang?: string): Observable<IVideoResponse> {
    return this.api.getMovieVideos(id, lang);
  }

  setDiscoverMovies(
    page: number = 1,
    lang?: string,
    sortBy: string = 'popularity.desc',
    genres?: number[],
    minRating?: number,
  ): void {
    this.load(
      'discover',
      this.api.getDiscoverMovies(page, sortBy, genres, minRating, lang),
      (data) => this.filteredMoviesSubject.next(data),
    );
  }

  loadGenres(lang?: string): void {
    // Genres are a side request: a failure here should not block the page
    // or replace the main error message, so it skips the shared state.
    const requestId = this.nextRequestId('genres');
    this.api
      .getGenres(lang)
      .pipe(take(1))
      .subscribe({
        next: (data) => {
          if (this.isCurrent('genres', requestId)) {
            this.genresSubject.next(data);
          }
        },
        error: () => undefined,
      });
  }

  private load<T>(stream: string, request: Observable<T>, apply: (data: T) => void): void {
    const requestId = this.nextRequestId(stream);
    this.pendingRequests++;
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    request.pipe(take(1)).subscribe({
      next: (data) => {
        if (this.isCurrent(stream, requestId)) {
          apply(data);
        }
        this.finishRequest();
      },
      error: () => {
        if (this.isCurrent(stream, requestId)) {
          this.errorSubject.next(
            'loadMoviesError',
          );
        }
        this.finishRequest();
      },
    });
  }

  private nextRequestId(stream: string): number {
    const id = (this.requestIds.get(stream) ?? 0) + 1;
    this.requestIds.set(stream, id);
    return id;
  }

  private isCurrent(stream: string, requestId: number): boolean {
    return this.requestIds.get(stream) === requestId;
  }

  private finishRequest(): void {
    this.pendingRequests = Math.max(0, this.pendingRequests - 1);
    if (this.pendingRequests === 0) {
      this.loadingSubject.next(false);
    }
  }
}

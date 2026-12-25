import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { ImoviePagination } from '../models/imovie-pagination';
import { ApiService } from './api-service';
import { MovieService } from './movie-service';

const page = (totalPages: number): ImoviePagination => ({
  page: 1,
  results: [],
  total_pages: totalPages,
  total_results: 0,
});

describe('MovieService', () => {
  it('exposes an error message when a request fails', () => {
    TestBed.configureTestingModule({
      providers: [
        MovieService,
        { provide: ApiService, useValue: { getNowPlayingMovies: () => throwError(() => new Error('offline')) } },
      ],
    });
    const service = TestBed.inject(MovieService);

    let error: string | null = null;
    let loading = true;
    service.error$.subscribe((value) => (error = value));
    service.loading$.subscribe((value) => (loading = value));

    service.setNowPlayingWithLanguage(1, 'en');

    expect(error as string | null).toBe('loadMoviesError');
    expect(loading).toBeFalse();
  });

  it('ignores a slow response after a newer request finished', () => {
    const first = new Subject<ImoviePagination>();
    const second = new Subject<ImoviePagination>();
    let call = 0;
    TestBed.configureTestingModule({
      providers: [
        MovieService,
        {
          provide: ApiService,
          useValue: { getNowPlayingMovies: () => (++call === 1 ? first : second) },
        },
      ],
    });
    const service = TestBed.inject(MovieService);

    const state: { latest: ImoviePagination | null } = { latest: null };
    service.nowPlaying$.subscribe((value) => { state.latest = value; });

    service.setNowPlayingWithLanguage(1, 'en');
    service.setNowPlayingWithLanguage(2, 'en');
    second.next(page(20));
    first.next(page(5));

    expect(state.latest?.total_pages).toBe(20);
  });

  it('publishes loaded movies and clears loading', () => {
    TestBed.configureTestingModule({
      providers: [
        MovieService,
        { provide: ApiService, useValue: { getNowPlayingMovies: () => of(page(3)) } },
      ],
    });
    const service = TestBed.inject(MovieService);

    const state: { latest: ImoviePagination | null } = { latest: null };
    let loading = true;
    service.nowPlaying$.subscribe((value) => { state.latest = value; });
    service.loading$.subscribe((value) => (loading = value));

    service.setNowPlayingWithLanguage(1, 'en');

    expect(state.latest?.total_pages).toBe(3);
    expect(loading).toBeFalse();
  });
});

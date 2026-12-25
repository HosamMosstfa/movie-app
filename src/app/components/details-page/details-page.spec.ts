import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { IMovieDetails } from '../../models/imovie-details';
import { AlertService } from '../../shared/alert-service';
import { MovieService } from '../../shared/movie-service';
import { WishlistService } from '../../shared/wishlist-service';
import { DetailsPage } from './details-page';

const details = {
  id: 550,
  title: 'Example Film',
  tagline: 'An example tagline.',
  overview: 'An example overview.',
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
  release_date: '2026-02-01',
  runtime: 121,
  vote_average: 8.4,
  vote_count: 1234,
  genres: [{ id: 18, name: 'Drama' }],
  spoken_languages: [{ english_name: 'English', iso_639_1: 'en', name: 'English' }],
  production_companies: [{ id: 1, logo_path: null, name: 'Example Studio', origin_country: 'US' }],
  homepage: 'https://example.com',
} as unknown as IMovieDetails;

describe('DetailsPage', () => {
  async function create(
    id: string,
    movie: IMovieDetails | null = null,
  ): Promise<ComponentFixture<DetailsPage>> {
    localStorage.removeItem('language');
    await TestBed.configureTestingModule({
      imports: [DetailsPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id })) },
        },
        {
          provide: MovieService,
          useValue: {
            loadGenres: () => undefined,
            setmovieDetails: () => undefined,
            setMovieRecommendation: () => undefined,
            getMovieVideos: () => of({ id: 550, results: [] }),
            genres$: of({ genres: [{ id: 18, name: 'Drama' }] }),
            movieDetails$: of(movie),
            MovieRecommendation$: of({ page: 1, results: [], total_pages: 1, total_results: 0 }),
            loading$: of(false),
            error$: of(null),
          },
        },
        {
          provide: WishlistService,
          useValue: { getCurrentUserId: () => null, isInWishlist: () => false },
        },
        { provide: AlertService, useValue: { warning: () => undefined } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(DetailsPage);
    fixture.detectChanges();
    return fixture;
  }

  it('accepts a numeric movie id', async () => {
    const fixture = await create('550');
    expect(fixture.componentInstance.movieId).toBe(550);
    expect(fixture.componentInstance.invalidId).toBeFalse();
  });

  it('flags a non-numeric movie id instead of loading forever', async () => {
    const fixture = await create('not-a-movie');
    expect(fixture.componentInstance.invalidId).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('Movie not found');
  });

  it('renders the hero, meta, studio and website from details', async () => {
    const fixture = await create('550', details);
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Example Film');
    expect(text).toContain('An example tagline.');
    expect(text).toContain('An example overview.');
    expect(text).toContain('Drama');
    expect(text).toContain('121 min');
    expect(text).toContain('Example Studio');
    expect(text).toContain('Official website');
    expect(text).toContain('Add to wishlist');
  });

  it('translates known error keys and falls back safely for unknown ones', async () => {
    const fixture = await create('550');
    expect(fixture.componentInstance.errorText('loadMoviesError')).toContain('Could not load');
    expect(fixture.componentInstance.errorText('raw failure')).toContain('Could not load');
  });
});

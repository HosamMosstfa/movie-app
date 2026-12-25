import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Movie } from '../../models/imovie-pagination';
import { AlertService } from '../../shared/alert-service';
import { MovieService } from '../../shared/movie-service';
import { WishlistService } from '../../shared/wishlist-service';
import { HomePage } from './home-page';

const featuredMovie: Movie = {
  adult: false,
  backdrop_path: '/backdrop.jpg',
  genre_ids: [28],
  id: 7,
  original_language: 'en',
  original_title: 'Featured Film',
  overview: 'A featured overview.',
  popularity: 10,
  poster_path: '/poster.jpg',
  release_date: '2026-01-15',
  title: 'Featured Film',
  video: false,
  vote_average: 8.4,
  vote_count: 120,
};

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let movieService: jasmine.SpyObj<MovieService>;

  beforeEach(async () => {
    localStorage.removeItem('language');
    movieService = jasmine.createSpyObj<MovieService>('MovieService', [
      'loadGenres',
      'setNowPlayingWithLanguage',
      'setAllMovieByName',
      'setDiscoverMovies',
    ]);
    Object.assign(movieService, {
      nowPlaying$: of({ page: 1, results: [featuredMovie], total_pages: 4, total_results: 61 }),
      filteredMovies$: of(null),
      AllMovieByName$: of(null),
      genres$: of({ genres: [{ id: 28, name: 'Action' }] }),
      loading$: of(false),
      error$: of(null),
    });

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        { provide: MovieService, useValue: movieService },
        {
          provide: WishlistService,
          useValue: { getCurrentUserId: () => null, isInWishlist: () => false },
        },
        { provide: AlertService, useValue: { warning: () => undefined } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads now playing movies on init', () => {
    expect(movieService.setNowPlayingWithLanguage).toHaveBeenCalledWith(1, 'en');
    expect(component.totalPages).toBe(4);
    expect(component.totalResults).toBe(61);
  });

  it('features the first now-playing movie with genre names on cards', () => {
    expect(component.featured?.id).toBe(7);
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Featured');
    expect(text).toContain('Featured Film');
    expect(text).toContain('Action');
    expect(text).toContain('61 movies');
  });

  it('does not search with an empty query', () => {
    component.searchMovies('   ');
    expect(movieService.setAllMovieByName).not.toHaveBeenCalled();
  });

  it('filters by genre from the first page', () => {
    component.currentPage = 3;
    component.toggleGenre(28);
    expect(component.currentPage).toBe(1);
    expect(movieService.setDiscoverMovies).toHaveBeenCalledWith(
      1,
      'en',
      'popularity.desc',
      [28],
      undefined,
    );
  });

  it('builds a window of page numbers around the current page', () => {
    component.totalPages = 30;
    component.currentPage = 15;
    const pages = component.getPageNumbers();
    expect(pages.length).toBe(10);
    expect(pages).toContain(15);
  });

  it('translates known error keys and falls back safely for unknown ones', () => {
    expect(component.errorText('loadMoviesError')).toContain('Could not load movies');
    expect(component.errorText('some raw backend string')).toContain('Could not load movies');
  });
});

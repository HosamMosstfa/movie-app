import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiService } from './api-service';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('searches movies by name with paging and language', () => {
    service.getMovieByName('dune', 2, 'ar').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/search/movie'));
    expect(req.request.params.get('query')).toBe('dune');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('language')).toBe('ar');
    expect(req.request.params.has('api_key')).toBeTrue();
    req.flush({ page: 2, results: [], total_pages: 1, total_results: 0 });
  });

  it('only sends genre and rating filters when they are set', () => {
    service.getDiscoverMovies(1, 'popularity.desc', [28, 12], 7, 'en').subscribe();
    const filtered = httpMock.expectOne((r) => r.url.endsWith('/discover/movie'));
    expect(filtered.request.params.get('with_genres')).toBe('28,12');
    expect(filtered.request.params.get('vote_average.gte')).toBe('7');
    filtered.flush({ page: 1, results: [], total_pages: 1, total_results: 0 });

    service.getDiscoverMovies(1).subscribe();
    const plain = httpMock.expectOne((r) => r.url.endsWith('/discover/movie'));
    expect(plain.request.params.has('with_genres')).toBeFalse();
    expect(plain.request.params.has('vote_average.gte')).toBeFalse();
    plain.flush({ page: 1, results: [], total_pages: 1, total_results: 0 });
  });
});

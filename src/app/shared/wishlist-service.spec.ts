import { TestBed } from '@angular/core/testing';
import { IWishlistMovie } from '../models/wishlist-movie';
import { AlertService } from './alert-service';
import { Firebase } from './firebase';
import { WishlistService } from './wishlist-service';

const movie: IWishlistMovie = {
  id: 42,
  title: 'Dune',
  poster_path: '/dune.jpg',
  release_date: '2021-10-22',
  vote_average: 8,
  overview: 'Paul Atreides travels to Arrakis.',
};

describe('WishlistService', () => {
  let service: WishlistService;
  let saveUserWishlist: jasmine.Spy;

  beforeEach(() => {
    localStorage.clear();
    saveUserWishlist = jasmine.createSpy('saveUserWishlist').and.resolveTo(true);
    TestBed.configureTestingModule({
      providers: [
        WishlistService,
        {
          provide: Firebase,
          useValue: {
            saveUserWishlist,
            getUserWishlist: () => Promise.resolve([]),
          },
        },
        { provide: AlertService, useValue: { show: () => undefined } },
      ],
    });
    service = TestBed.inject(WishlistService);
    service.setCurrentUserId('user-1');
  });

  it('adds, counts and removes a movie', async () => {
    await service.addToWishlist(movie);
    expect(service.isInWishlist(42)).toBeTrue();
    expect(service.getWishlistCount()).toBe(1);

    // Adding the same movie twice should not duplicate it.
    await service.addToWishlist(movie);
    expect(service.getWishlistCount()).toBe(1);

    await service.removeFromWishlist(42);
    expect(service.isInWishlist(42)).toBeFalse();
    expect(service.getWishlistCount()).toBe(0);
  });

  it('stores only the fields the wishlist needs', async () => {
    const fullMovie = { ...movie, budget: 165000000 } as IWishlistMovie;
    await service.addToWishlist(fullMovie);

    const stored = service.getWishlist()[0] as unknown as Record<string, unknown>;
    expect(stored['title']).toBe('Dune');
    expect(stored['budget']).toBeUndefined();
  });

  it('clears the list when the user signs out', async () => {
    await service.addToWishlist(movie);
    service.setCurrentUserId(null);
    expect(service.getWishlistCount()).toBe(0);
    expect(localStorage.getItem('wishlist')).toBeNull();
  });
});

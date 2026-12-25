import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { IWishlistMovie } from '../../models/wishlist-movie';
import { AlertService } from '../../shared/alert-service';
import { WishlistService } from '../../shared/wishlist-service';
import { WatchListPage } from './watch-list-page';

const savedMovie: IWishlistMovie = {
  id: 9,
  title: 'Saved Film',
  poster_path: '/poster.jpg',
  release_date: '2025-05-01',
  vote_average: 7.9,
  overview: 'A saved overview.',
};

describe('WatchListPage', () => {
  async function create(movies: IWishlistMovie[]): Promise<{
    fixture: ComponentFixture<WatchListPage>;
    clearWishlist: jasmine.Spy;
  }> {
    localStorage.removeItem('language');
    const clearWishlist = jasmine.createSpy('clearWishlist').and.resolveTo(undefined);
    await TestBed.configureTestingModule({
      imports: [WatchListPage],
      providers: [
        provideRouter([]),
        {
          provide: WishlistService,
          useValue: {
            getCurrentUserId: () => 'user-1',
            getWishlistObservable: () => of(movies),
            getWishlist: () => movies,
            removeFromWishlist: () => Promise.resolve(),
            clearWishlist,
          },
        },
        { provide: AlertService, useValue: { error: () => undefined } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(WatchListPage);
    fixture.detectChanges();
    return { fixture, clearWishlist };
  }

  it('shows the empty state when there are no movies', async () => {
    const { fixture } = await create([]);
    expect(fixture.nativeElement.textContent).toContain('Nothing saved yet');
    expect(fixture.nativeElement.textContent).toContain('Discover movies');
  });

  it('shows saved movies with count, overview and actions', async () => {
    const { fixture } = await create([savedMovie]);
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Saved Film');
    expect(text).toContain('A saved overview.');
    expect(text).toContain('1 movie');
    expect(text).toContain('Clear all');
  });

  it('asks in a translated modal before clearing the whole wishlist', async () => {
    const { fixture, clearWishlist } = await create([savedMovie]);
    const component = fixture.componentInstance;

    component.clearAllWishlist();
    fixture.detectChanges();
    expect(component.confirmClearOpen).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('Clear your whole wishlist?');
    expect(clearWishlist).not.toHaveBeenCalled();

    await component.confirmClearAllWishlist();
    expect(component.confirmClearOpen).toBeFalse();
    expect(clearWishlist).toHaveBeenCalledWith(true);
  });
});

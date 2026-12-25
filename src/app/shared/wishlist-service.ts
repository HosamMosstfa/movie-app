import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { IWishlistMovie } from '../models/wishlist-movie';
import { AlertService } from './alert-service';
import { Firebase } from './firebase';
import { LanguageService } from './language.service';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private wishlist: IWishlistMovie[] = [];
  private wishlistSubject = new BehaviorSubject<IWishlistMovie[]>([]);
  private wishlistCountSubject = new BehaviorSubject<number>(0);
  private firebaseService = inject(Firebase);
  private alertService = inject(AlertService);
  private i18n = inject(LanguageService);
  private currentUserId: string | null = null;
  private localVersion = 0;

  constructor() {
    this.currentUserId = this.readSavedUserId();
    if (this.currentUserId) {
      this.loadWishlist();
    }
  }

  setCurrentUserId(userId: string | null): void {
    if (userId === this.currentUserId) {
      return;
    }
    this.currentUserId = userId;
    if (userId) {
      void this.syncFromFirebase(userId);
    } else {
      this.wishlist = [];
      this.publish();
      try {
        localStorage.removeItem('wishlist');
      } catch {
        // Nothing else to clean up.
      }
    }
  }

  getCurrentUserId(): string | null {
    return this.currentUserId;
  }

  async addToWishlist(movie: IWishlistMovie): Promise<void> {
    if (this.isInWishlist(movie.id)) {
      return;
    }
    this.wishlist.push(toWishlistMovie(movie));
    this.localVersion++;
    const synced = await this.saveWishlist(true);
    this.alertService.show(this.i18n.t(synced ? 'wishlistAdded' : 'wishlistSyncFailed', { title: movie.title }));
  }

  async removeFromWishlist(movieId: number): Promise<void> {
    const movie = this.wishlist.find((m) => m.id === movieId);
    this.wishlist = this.wishlist.filter((m) => m.id !== movieId);
    this.localVersion++;
    await this.saveWishlist(true);
    if (movie) {
      this.alertService.show(this.i18n.t('wishlistRemoved', { title: movie.title }));
    }
  }

  isInWishlist(movieId: number): boolean {
    return this.wishlist.some((m) => m.id === movieId);
  }

  getWishlist(): IWishlistMovie[] {
    return [...this.wishlist];
  }

  getWishlistObservable(): Observable<IWishlistMovie[]> {
    return this.wishlistSubject.asObservable();
  }

  getWishlistCountObservable(): Observable<number> {
    return this.wishlistCountSubject.asObservable();
  }

  getWishlistCount(): number {
    return this.wishlist.length;
  }

  async clearWishlist(syncToFirebase: boolean = true): Promise<void> {
    this.wishlist = [];
    this.localVersion++;
    await this.saveWishlist(syncToFirebase);
  }

  async loadWishlistFromArray(
    wishlistArray: IWishlistMovie[],
    syncToFirebase: boolean = false,
  ): Promise<void> {
    this.wishlist = wishlistArray.map(toWishlistMovie);
    this.localVersion++;
    await this.saveWishlist(syncToFirebase);
  }

  async toggleWishlist(movie: IWishlistMovie): Promise<void> {
    if (this.isInWishlist(movie.id)) {
      await this.removeFromWishlist(movie.id);
    } else {
      await this.addToWishlist(movie);
    }
  }

  private async syncFromFirebase(userId: string): Promise<void> {
    const versionAtStart = this.localVersion;
    try {
      const remote = await this.firebaseService.getUserWishlist(userId);
      // Ignore the result if the user changed while we were fetching.
      if (this.currentUserId !== userId) {
        return;
      }
      if (this.localVersion === versionAtStart) {
        this.wishlist = remote.map(toWishlistMovie);
        await this.saveWishlist(false);
      } else {
        // The user changed the list while we fetched; keep those changes
        // and merge in anything that only exists remotely.
        const localIds = new Set(this.wishlist.map((m) => m.id));
        const merged = [
          ...this.wishlist,
          ...remote.filter((m) => !localIds.has(m.id)).map(toWishlistMovie),
        ];
        this.wishlist = merged;
        await this.saveWishlist(true);
      }
    } catch {
      // Keep whatever is stored locally if the fetch fails.
    }
  }

  private readSavedUserId(): string | null {
    try {
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        const user = JSON.parse(savedUser) as { uid?: string };
        return user?.uid ?? null;
      }
    } catch {
      return null;
    }
    return null;
  }

  private loadWishlist(): void {
    try {
      const savedWishlist = localStorage.getItem('wishlist');
      if (savedWishlist) {
        const parsed: unknown = JSON.parse(savedWishlist);
        this.wishlist = Array.isArray(parsed)
          ? parsed
              .filter(
                (item): item is IWishlistMovie =>
                  typeof item === 'object' &&
                  item !== null &&
                  typeof (item as IWishlistMovie).id === 'number' &&
                  typeof (item as IWishlistMovie).title === 'string',
              )
              .map(toWishlistMovie)
          : [];
        this.publish();
      }
    } catch {
      this.wishlist = [];
    }
  }

  private async saveWishlist(syncToFirebase: boolean): Promise<boolean> {
    try {
      localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
    } catch {
      // The in-memory list still works for this session.
    }
    this.publish();

    if (syncToFirebase && this.currentUserId) {
      return this.firebaseService.saveUserWishlist(this.currentUserId, this.wishlist);
    }
    return true;
  }

  private publish(): void {
    this.wishlistSubject.next([...this.wishlist]);
    this.wishlistCountSubject.next(this.wishlist.length);
  }
}

function toWishlistMovie(movie: IWishlistMovie): IWishlistMovie {
  return {
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path ?? null,
    release_date: movie.release_date ?? '',
    vote_average: movie.vote_average ?? 0,
    overview: movie.overview ?? '',
  };
}

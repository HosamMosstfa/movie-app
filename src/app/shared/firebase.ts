import { Injectable } from '@angular/core';
import type { Auth, User } from 'firebase/auth';
import type { Database } from 'firebase/database';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { IWishlistMovie } from '../models/wishlist-movie';
import { TranslationKey } from './translations';

interface FirebaseModules {
  auth: Auth;
  database: Database;
  authApi: typeof import('firebase/auth');
  databaseApi: typeof import('firebase/database');
}

export function authErrorMessage(error: unknown, t?: (key: TranslationKey) => string): string {
  const code = (error as { code?: string } | null)?.code ?? '';
  const key: TranslationKey =
    code === 'auth/email-already-in-use' ? 'authEmailInUse'
    : code === 'auth/invalid-email' ? 'authInvalidEmail'
    : code === 'auth/weak-password' ? 'authWeakPassword'
    : code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found' ? 'authInvalidCredential'
    : code === 'auth/too-many-requests' ? 'authTooMany'
    : code === 'auth/network-request-failed' ? 'authNetwork'
    : 'authGeneric';
  return t ? t(key) : key;
}

@Injectable({
  providedIn: 'root',
})
export class Firebase {
  private modulesPromise: Promise<FirebaseModules> | null = null;
  private authStateSubject = new BehaviorSubject<User | null | undefined>(undefined);
  private listeningToAuth = false;

  readonly authState$: Observable<User | null | undefined> = this.authStateSubject.asObservable();

  // The SDK is loaded on first use so it stays out of the initial bundle.
  private load(): Promise<FirebaseModules> {
    if (!this.modulesPromise) {
      this.modulesPromise = (async () => {
        const [{ initializeApp }, authApi, databaseApi] = await Promise.all([
          import('firebase/app'),
          import('firebase/auth'),
          import('firebase/database'),
        ]);
        const app = initializeApp(environment.firebase);
        return {
          auth: authApi.getAuth(app),
          database: databaseApi.getDatabase(app),
          authApi,
          databaseApi,
        };
      })();
    }
    return this.modulesPromise;
  }

  private async startAuthListener(): Promise<void> {
    if (this.listeningToAuth) {
      return;
    }
    this.listeningToAuth = true;
    const { auth, authApi } = await this.load();
    authApi.onAuthStateChanged(auth, (user) => this.authStateSubject.next(user));
  }

  async waitForAuthReady(): Promise<User | null> {
    const known = this.authStateSubject.getValue();
    if (known !== undefined) {
      return known;
    }
    const { auth, authApi } = await this.load();
    return new Promise((resolve) => {
      const unsubscribe = authApi.onAuthStateChanged(auth, (user) => {
        unsubscribe();
        this.authStateSubject.next(user);
        resolve(user);
      });
    });
  }

  watchAuthState(): Observable<User | null | undefined> {
    void this.startAuthListener();
    return this.authState$;
  }

  async registerUser(username: string, email: string, password: string): Promise<void> {
    const { auth, database, authApi, databaseApi } = await this.load();
    const { user } = await authApi.createUserWithEmailAndPassword(auth, email, password);

    if (username.trim()) {
      await authApi.updateProfile(user, { displayName: username.trim() });
    }

    await authApi.sendEmailVerification(user);
    await databaseApi.set(databaseApi.ref(database, `users/${user.uid}`), {
      email,
      name: username.trim(),
      emailVerified: false,
    });

    // Registration signs the new user in automatically; sign back out so
    // they return through the normal verified login flow.
    await authApi.signOut(auth);
  }

  async loginUser(email: string, password: string): Promise<User | 'NotVerified'> {
    const { auth, database, authApi, databaseApi } = await this.load();
    const { user } = await authApi.signInWithEmailAndPassword(auth, email, password);

    await user.reload();

    if (!user.emailVerified) {
      return 'NotVerified';
    }

    try {
      const userRef = databaseApi.ref(database, `users/${user.uid}`);
      const snapshot = await databaseApi.get(userRef);
      if (snapshot.exists()) {
        await databaseApi.update(userRef, { emailVerified: true });
      }
    } catch {
      // The flag in the database is only informational; login still counts.
    }

    return user;
  }

  async logoutUser(): Promise<void> {
    const { auth, authApi } = await this.load();
    await authApi.signOut(auth);
  }

  async sendVerificationEmail(): Promise<void> {
    const { auth, authApi } = await this.load();
    if (!auth.currentUser) {
      throw new Error('No signed-in user to verify.');
    }
    await authApi.sendEmailVerification(auth.currentUser);
  }

  async sendPasswordReset(email: string): Promise<void> {
    const { auth, authApi } = await this.load();
    await authApi.sendPasswordResetEmail(auth, email);
  }

  async getUserWishlist(userId: string): Promise<IWishlistMovie[]> {
    const { database, databaseApi } = await this.load();
    const snapshot = await databaseApi.get(databaseApi.ref(database, `users/${userId}/wishlist`));

    if (!snapshot.exists()) {
      return [];
    }
    const data: unknown = snapshot.val();
    const items = Array.isArray(data) ? data : Object.values(data as Record<string, unknown>);
    return items.filter(isWishlistMovie);
  }

  async saveUserWishlist(userId: string, wishlist: IWishlistMovie[]): Promise<boolean> {
    try {
      const { database, databaseApi } = await this.load();
      const wishlistObj: Record<string, IWishlistMovie> = {};
      for (const movie of wishlist) {
        wishlistObj[String(movie.id)] = movie;
      }
      await databaseApi.set(
        databaseApi.ref(database, `users/${userId}/wishlist`),
        Object.keys(wishlistObj).length > 0 ? wishlistObj : null,
      );
      return true;
    } catch {
      return false;
    }
  }
}

function isWishlistMovie(value: unknown): value is IWishlistMovie {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const movie = value as Partial<IWishlistMovie>;
  return typeof movie.id === 'number' && typeof movie.title === 'string';
}

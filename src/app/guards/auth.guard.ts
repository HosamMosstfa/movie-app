import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AlertService } from '../shared/alert-service';
import { Firebase } from '../shared/firebase';
import { LanguageService } from '../shared/language.service';
import { WishlistService } from '../shared/wishlist-service';

export const authGuard: CanActivateFn = async (_route, state) => {
  const firebaseService = inject(Firebase);
  const wishlistService = inject(WishlistService);
  const alertService = inject(AlertService);
  const router = inject(Router);
  const i18n = inject(LanguageService);

  const user = await firebaseService.waitForAuthReady();
  if (user && user.emailVerified) {
    wishlistService.setCurrentUserId(user.uid);
    return true;
  }

  wishlistService.setCurrentUserId(null);
  alertService.warning(i18n.t('pleaseLoginFirst'));
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

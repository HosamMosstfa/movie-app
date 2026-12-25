import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { AlertService } from '../../shared/alert-service';
import { Firebase } from '../../shared/firebase';
import { WishlistService } from '../../shared/wishlist-service';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  async function create(
    returnUrl: string | null,
    loginResult: unknown = { uid: 'u1', email: 'a@b.com', displayName: 'Hossam' },
  ) {
    const alert = jasmine.createSpyObj<AlertService>('AlertService', [
      'show',
      'error',
      'warning',
    ]);
    const firebase = {
      loginUser: () =>
        loginResult instanceof Error
          ? Promise.reject(loginResult)
          : Promise.resolve(loginResult),
      getUserWishlist: () => Promise.resolve([]),
      sendVerificationEmail: jasmine.createSpy('sendVerificationEmail').and.resolveTo(),
      sendPasswordReset: jasmine.createSpy('sendPasswordReset').and.resolveTo(),
    };

    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideRouter([]),
        { provide: Firebase, useValue: firebase },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap(returnUrl ? { returnUrl } : {}),
            },
          },
        },
        { provide: AlertService, useValue: alert },
        {
          provide: WishlistService,
          useValue: {
            setCurrentUserId: () => undefined,
            loadWishlistFromArray: () => Promise.resolve(),
            clearWishlist: () => Promise.resolve(),
          },
        },
      ],
    }).compileComponents();

    const router = { navigateByUrl: spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true) };
    const fixture: ComponentFixture<LoginPage> = TestBed.createComponent(LoginPage);
    fixture.componentInstance.emailAddress = 'a@b.com';
    fixture.componentInstance.Password = 'secret1';
    return { fixture, component: fixture.componentInstance, router, alert, firebase };
  }

  it('returns to the page the guard sent the user from', async () => {
    const { component, router } = await create('/wishlist');
    await component.submitLogin();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/wishlist');
  });

  it('ignores an external returnUrl', async () => {
    const { component, router } = await create('https://example.com');
    await component.submitLogin();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/home');
  });

  it('shows a translated message when login fails', async () => {
    const error = Object.assign(new Error('nope'), { code: 'auth/invalid-credential' });
    const { component, alert } = await create(null, error);
    await component.submitLogin();
    expect(alert.error).toHaveBeenCalledWith(
      'Login failed. Please check your email and password.',
    );
  });

  it('opens the verify dialog for an unverified user and closes it with Escape', async () => {
    const { fixture, component } = await create(null, 'NotVerified');
    await component.submitLogin();
    fixture.detectChanges();

    expect(component.activeModal).toBe('verify');
    const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.textContent).toContain('Verify your email');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(component.activeModal).toBeNull();
  });

  it('resends the verification email and closes the dialog', async () => {
    const { component, alert, firebase } = await create(null, 'NotVerified');
    await component.submitLogin();
    await component.resendVerification();

    expect(firebase.sendVerificationEmail).toHaveBeenCalled();
    expect(component.activeModal).toBeNull();
    expect(alert.show).toHaveBeenCalledWith(
      'Verification email sent. Please check your inbox.',
    );
  });

  it('opens the reset dialog prefilled and sends the reset email', async () => {
    const { fixture, component, alert, firebase } = await create(null);
    component.openForgotPasswordModal();
    fixture.detectChanges();

    expect(component.activeModal).toBe('forgot');
    expect(component.emailReset).toBe('a@b.com');
    const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.getAttribute('aria-labelledby')).toBe('reset-title');

    await component.confirmResetPassword();
    expect(firebase.sendPasswordReset).toHaveBeenCalledWith('a@b.com');
    expect(component.activeModal).toBeNull();
    expect(alert.show).toHaveBeenCalledWith(
      'Password reset email sent. Please check your inbox.',
    );
  });

  it('closes the dialog when the backdrop itself is clicked', async () => {
    const { fixture, component } = await create(null);
    component.openForgotPasswordModal();
    fixture.detectChanges();

    const backdrop = fixture.nativeElement.querySelector('.modal-backdrop') as HTMLElement;
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(component.activeModal).toBeNull();
  });
});

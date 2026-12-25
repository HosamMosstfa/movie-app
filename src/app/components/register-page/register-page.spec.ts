import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AlertService } from '../../shared/alert-service';
import { Firebase } from '../../shared/firebase';
import { RegisterPage } from './register-page';

describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  async function create(registerUser: jasmine.Spy) {
    const alert = jasmine.createSpyObj<AlertService>('AlertService', [
      'show',
      'error',
      'warning',
    ]);

    await TestBed.configureTestingModule({
      imports: [RegisterPage],
      providers: [
        provideRouter([]),
        { provide: Firebase, useValue: { registerUser } },
        { provide: AlertService, useValue: alert },
      ],
    }).compileComponents();

    const router = { navigateByUrl: spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true) };
    const fixture = TestBed.createComponent(RegisterPage);
    const component = fixture.componentInstance;
    component.username = 'Hossam';
    component.emailAddress = 'a@b.com';
    component.Password = 'secret1';
    component.confirmPassword = 'secret1';
    return { fixture, component, router, alert };
  }

  it('does not register when the passwords differ', async () => {
    const registerUser = jasmine.createSpy('registerUser').and.resolveTo();
    const { component, alert } = await create(registerUser);
    component.confirmPassword = 'secret2';

    await component.submitRegister();

    expect(registerUser).not.toHaveBeenCalled();
    expect(alert.error).toHaveBeenCalledWith('Passwords do not match.');
  });

  it('registers and goes to login when the form is valid', async () => {
    const registerUser = jasmine.createSpy('registerUser').and.resolveTo();
    const { component, router, alert } = await create(registerUser);

    await component.submitRegister();

    expect(registerUser).toHaveBeenCalledWith('Hossam', 'a@b.com', 'secret1');
    expect(alert.show).toHaveBeenCalledWith(
      'Account created. Verify your email, then log in.',
    );
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });

  it('shows a translated message when the email is already registered', async () => {
    const error = Object.assign(new Error('nope'), { code: 'auth/email-already-in-use' });
    const registerUser = jasmine.createSpy('registerUser').and.rejectWith(error);
    const { component, alert } = await create(registerUser);

    await component.submitRegister();

    expect(alert.error).toHaveBeenCalledWith(
      'This email is already registered. Try logging in instead.',
    );
  });

  it('renders the translated form with language and theme tools', async () => {
    const registerUser = jasmine.createSpy('registerUser').and.resolveTo();
    const { fixture } = await create(registerUser);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Create your account');
    expect(text).toContain('Full name');
    expect(fixture.nativeElement.querySelector('.auth-tools .segmented')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.auth-brand')?.getAttribute('href')).toBe(
      '/home',
    );
  });
});

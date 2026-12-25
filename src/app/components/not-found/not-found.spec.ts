import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotFound } from './not-found';

describe('NotFound', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  async function create(): Promise<ComponentFixture<NotFound>> {
    await TestBed.configureTestingModule({
      imports: [NotFound],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(NotFound);
    fixture.detectChanges();
    return fixture;
  }

  it('explains the error and links back home', async () => {
    const fixture = await create();

    expect(fixture.nativeElement.textContent).toContain('Page not found');
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/home');
    expect(link.textContent).toContain('Back to home');
  });

  it('follows the selected language', async () => {
    const fixture = await create();
    fixture.componentInstance.i18n.setLanguage('ar');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('الصفحة غير موجودة');
    expect(fixture.nativeElement.textContent).toContain('العودة إلى الرئيسية');
  });
});

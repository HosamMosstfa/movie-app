import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../shared/language.service';
import { IconComponent } from '../icon/icon';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, IconComponent],
  templateUrl: './footer.html',
  styleUrls: ['./footer.css'],
})
export class Footer {
  public i18n = inject(LanguageService);
  currentYear = new Date().getFullYear();
}

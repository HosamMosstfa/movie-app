import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../shared/language.service';
import { IconComponent } from '../icon/icon';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, IconComponent],
  templateUrl: './not-found.html',
  styleUrls: ['./not-found.css'],
})
export class NotFound {
  public i18n = inject(LanguageService);
}

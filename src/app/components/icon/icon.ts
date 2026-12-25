import { Component, Input } from '@angular/core';

export type IconName =
  | 'film' | 'home' | 'heart' | 'globe' | 'sun' | 'moon' | 'user' | 'gear'
  | 'logout' | 'login' | 'search' | 'x' | 'menu' | 'arrow-up' | 'arrow-start'
  | 'arrow-end' | 'trash' | 'play' | 'star' | 'check' | 'chevron-down' | 'external';

const PATHS: Record<IconName, string[]> = {
  film: ['M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z', 'M8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4'],
  home: ['M4 11 12 4l8 7', 'M6 9.5V20h12V9.5', 'M10 20v-5h4v5'],
  heart: ['M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z'],
  globe: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M3 12h18M12 3c2.4 2.5 3.6 5.6 3.6 9S14.4 18.5 12 21c-2.4-2.5-3.6-5.6-3.6-9S9.6 5.5 12 3Z'],
  sun: ['M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'],
  moon: ['M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z'],
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M4.5 20.5c1.2-3.2 4-4.8 7.5-4.8s6.3 1.6 7.5 4.8'],
  gear: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', 'M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z'],
  logout: ['M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4', 'M15 8l4 4-4 4M19 12H9'],
  login: ['M14 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4', 'M9 8l-4 4 4 4M5 12h11'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'm20 20-3.8-3.8'],
  x: ['M6 6l12 12M18 6 6 18'],
  menu: ['M4 7h16M4 12h16M4 17h16'],
  'arrow-up': ['M12 19V5M6 11l6-6 6 6'],
  'arrow-start': ['M19 12H5M11 6l-6 6 6 6'],
  'arrow-end': ['M5 12h14M13 6l6 6-6 6'],
  trash: ['M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6'],
  play: ['M8 5v14l11-7z'],
  star: ['m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8z'],
  check: ['m5 12 4 4L19 6'],
  'chevron-down': ['m6 9 6 6 6-6'],
  external: ['M14 4h6v6M20 4 11 13', 'M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6'],
};

@Component({
  selector: 'app-icon',
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      [attr.fill]="filled ? 'currentColor' : 'none'" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      @for (path of paths; track path) { <path [attr.d]="path" /> }
    </svg>
  `,
  styles: [`:host{display:inline-flex;flex:none;width:1.15em;height:1.15em}svg{width:100%;height:100%;display:block}`],
})
export class IconComponent {
  @Input({ required: true }) name!: IconName;
  @Input() filled = false;
  get paths(): string[] { return PATHS[this.name] ?? []; }
}

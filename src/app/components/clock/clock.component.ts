import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Observable, of, timer } from 'rxjs';
import { map } from 'rxjs/operators';

const REFRESH_CLOCK_INTERVAL = 1000;
@UntilDestroy()
@Component({
  selector: 't-clock',
  templateUrl: './clock.component.html',
  styleUrls: ['./clock.component.scss'],
})
export class ClockComponent implements OnInit {
  clock$: Observable<string[]>;
  private readonly _isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this._isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this._isBrowser) {
      this.clock$ = of(['0', '0', 'colon-solid', '0', '0']);
      return;
    }
    this.clock$ = timer(0, REFRESH_CLOCK_INTERVAL).pipe(
      untilDestroyed(this),
      map(() => this.renderClock())
    );
  }

  renderClock(): string[] {
    let now = new Date();
    let hours = this.formatTwoDigits(now.getHours());
    let minutes = this.formatTwoDigits(now.getMinutes());
    let isOddSecond = now.getSeconds() % 2 !== 0;
    let blinking = `colon-${isOddSecond ? 'solid' : 'faded'}`;
    return [...hours, blinking, ...minutes];
  }

  formatTwoDigits(num: number): string[] {
    return `${num}`.padStart(2, '0').split('');
  }
}

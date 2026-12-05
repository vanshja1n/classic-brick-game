import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID, ViewEncapsulation } from '@angular/core';
import { SoundManagerService } from '@trungk18/services/sound-manager.service';
import { TetrisQuery } from '@trungk18/state/tetris/tetris.query';
import { TetrisService } from '@trungk18/state/tetris/tetris.service';
import { Observable } from 'rxjs';

const THEME_STORAGE_KEY = 'BRICK_GAME_THEME';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AppComponent implements OnInit {
  sound$: Observable<boolean>;
  isDarkMode = false;
  copied = false;

  private _toastTimer: ReturnType<typeof setTimeout>;
  private readonly _isBrowser: boolean;

  constructor(
    private _tetrisQuery: TetrisQuery,
    private _tetrisService: TetrisService,
    private _soundManager: SoundManagerService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this._isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.sound$ = this._tetrisQuery.sound$;
    if (this._isBrowser) {
      this.isDarkMode = document.documentElement.classList.contains('dark-theme');
      this._syncThemeColorMeta();
    }
  }

  toggleSound(): void {
    this._tetrisService.setSound();
    if (this._isBrowser && this._tetrisQuery.isEnableSound) {
      this._soundManager.move();
    }
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    if (!this._isBrowser) {
      return;
    }
    document.documentElement.classList.toggle('dark-theme', this.isDarkMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, this.isDarkMode ? 'dark' : 'light');
    } catch {}
    this._syncThemeColorMeta();
  }

  shareScore(): void {
    if (!this._isBrowser) {
      return;
    }
    const { points, max, speed, clearedLines } = this._tetrisQuery.raw;
    const url = window.location.href.split('#')[0];
    const hasProgress = points > 0 || clearedLines > 0;
    const lines = ['🧱 Classic Brick Game'];

    if (hasProgress) {
      lines.push(max > 0 ? `🏆 Score: ${points} | High Score: ${max}` : `🏆 Score: ${points}`);
      lines.push(`⚡ Level: ${speed} | Lines: ${clearedLines}`);
    } else if (max > 0) {
      lines.push(`🏆 High Score: ${max}`);
    }

    if (url) {
      lines.push(`Play free: ${url}`);
    }

    const summary = lines.join('\n');

    this._copyToClipboard(summary).then(() => {
      this.copied = true;
      if (this._toastTimer) {
        clearTimeout(this._toastTimer);
      }
      this._toastTimer = setTimeout(() => {
        this.copied = false;
      }, 2000);
    });
  }

  private _syncThemeColorMeta(): void {
    if (!this._isBrowser) {
      return;
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', this.isDarkMode ? '#16181C' : '#F6F3EC');
    }
  }

  private _copyToClipboard(text: string): Promise<void> {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => this._fallbackCopy(text));
    }
    return this._fallbackCopy(text);
  }

  private _fallbackCopy(text: string): Promise<void> {
    return new Promise((resolve) => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {}
      document.body.removeChild(textarea);
      resolve();
    });
  }
}

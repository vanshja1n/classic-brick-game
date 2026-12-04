import { isPlatformBrowser } from '@angular/common';
import { Component, HostListener, Inject, OnInit, OnDestroy, ElementRef, PLATFORM_ID, Renderer2 } from '@angular/core';
import { TetrisKeyboard } from '@trungk18/interface/keyboard';
import { SoundManagerService } from '@trungk18/services/sound-manager.service';
import { KeyboardQuery } from '@trungk18/state/keyboard/keyboard.query';
import { KeyboardService } from '@trungk18/state/keyboard/keyboard.service';
import { TetrisQuery } from '@trungk18/state/tetris/tetris.query';
import { TetrisService } from '@trungk18/state/tetris/tetris.service';
import { Observable } from 'rxjs';
const KeyUp = 'document:keyup';
const KeyDown = 'document:keydown';
const CONSOLE_WIDTH = 560;
const CONSOLE_HEIGHT = 860;

@Component({
  selector: 'angular-tetris',
  templateUrl: './angular-tetris.component.html',
  styleUrls: ['./angular-tetris.component.scss']
})
export class AngularTetrisComponent implements OnInit, OnDestroy {
  drop$: Observable<boolean>;
  isShowLogo$: Observable<boolean>;
  filling = 0;
  private _resizeObserver: { observe(target: Element): void; disconnect(): void };
  private readonly _isBrowser: boolean;

  get hasCurrent() {
    return !!this._tetrisQuery.current;
  }

  constructor(
    private _tetrisService: TetrisService,
    private _tetrisQuery: TetrisQuery,
    private _keyboardService: KeyboardService,
    private _keyboardQuery: KeyboardQuery,
    private _soundManager: SoundManagerService,
    private _el: ElementRef,
    private _render: Renderer2,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this._isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.drop$ = this._keyboardQuery.drop$;
    this.isShowLogo$ = this._tetrisQuery.isShowLogo$;
    if (!this._isBrowser) {
      return;
    }

    this.resize();
    const stage = this._el.nativeElement.parentElement;
    const ResizeObs = (window as any).ResizeObserver;
    if (stage && ResizeObs) {
      this._resizeObserver = new ResizeObs(() => this.resize());
      this._resizeObserver.observe(stage);
    }
  }

  ngOnDestroy(): void {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
  }

  @HostListener('window:resize')
  resize() {
    if (!this._isBrowser) {
      return;
    }
    const stage = this._el.nativeElement.parentElement;
    const availWidth = stage ? stage.clientWidth - 16 : document.documentElement.clientWidth - 16;
    const availHeight = stage ? stage.clientHeight - 8 : document.documentElement.clientHeight - 160;
    const scaleX = availWidth / CONSOLE_WIDTH;
    const scaleY = availHeight / CONSOLE_HEIGHT;
    const scale = Math.max(0.32, Math.min(scaleX, scaleY, 1.02));
    this._render.setStyle(this._el.nativeElement, 'transform', `scale(${scale.toFixed(4)})`);
  }

  keyboardMouseDown(key: string) {
    this[`keyDown${key}`]();
  }

  keyboardMouseUp(key: string) {
    this[`keyUp${key}`]();
  }

  @HostListener('window:beforeunload', ['$event'])
  unloadHandler(event: Event) {
    if (!!this._tetrisQuery.current) {
      event.preventDefault();
      event.returnValue = true;
    }
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.Left}`, ['$event'])
  keyDownLeft(event?: KeyboardEvent) {
    event?.preventDefault();
    this._soundManager.move();
    this._keyboardService.setKeỵ({
      left: true
    });
    if (this.hasCurrent) {
      this._tetrisService.moveLeft();
    } else {
      this._tetrisService.decreaseLevel();
    }
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.Left}`)
  keyUpLeft() {
    this._keyboardService.setKeỵ({
      left: false
    });
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.Right}`, ['$event'])
  keyDownRight(event?: KeyboardEvent) {
    event?.preventDefault();
    this._soundManager.move();
    this._keyboardService.setKeỵ({
      right: true
    });
    if (this.hasCurrent) {
      this._tetrisService.moveRight();
    } else {
      this._tetrisService.increaseLevel();
    }
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.Right}`)
  keyUpRight() {
    this._keyboardService.setKeỵ({
      right: false
    });
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.Up}`, ['$event'])
  keyDownUp(event?: KeyboardEvent) {
    event?.preventDefault();
    this._soundManager.rotate();
    this._keyboardService.setKeỵ({
      up: true
    });
    if (this.hasCurrent) {
      this._tetrisService.rotate();
    } else {
      this._tetrisService.increaseStartLine();
    }
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.Up}`)
  keyUpUp() {
    this._keyboardService.setKeỵ({
      up: false
    });
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.Down}`, ['$event'])
  keyDownDown(event?: KeyboardEvent) {
    event?.preventDefault();
    this._soundManager.move();
    this._keyboardService.setKeỵ({
      down: true
    });
    if (this.hasCurrent) {
      this._tetrisService.moveDown();
    } else {
      this._tetrisService.decreaseStartLine();
    }
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.Down}`)
  keyUpDown() {
    this._keyboardService.setKeỵ({
      down: false
    });
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.Space}`, ['$event'])
  keyDownSpace(event?: KeyboardEvent) {
    event?.preventDefault();
    this._keyboardService.setKeỵ({
      drop: true
    });
    if (this.hasCurrent) {
      this._soundManager.fall();
      this._tetrisService.drop();
      return;
    }
    this._soundManager.start();
    this._tetrisService.start();
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.Space}`)
  keyUpSpace() {
    this._keyboardService.setKeỵ({
      drop: false
    });
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.S}`)
  keyDownSound() {
    this._soundManager.move();
    this._tetrisService.setSound();
    this._keyboardService.setKeỵ({
      sound: true
    });
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.S}`)
  keyUpSound() {
    this._keyboardService.setKeỵ({
      sound: false
    });
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.M}`)
  keyDownMute() {
    this.keyDownSound();
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.M}`)
  keyUpMute() {
    this.keyUpSound();
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.P}`)
  keyDownPause() {
    this._soundManager.move();
    this._keyboardService.setKeỵ({
      pause: true
    });
    if (this._tetrisQuery.canStartGame) {
      this._tetrisService.resume();
    } else {
      this._tetrisService.pause();
    }
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.P}`)
  keyUpPause() {
    this._keyboardService.setKeỵ({
      pause: false
    });
  }

  @HostListener(`${KeyDown}.${TetrisKeyboard.R}`)
  keyDownReset() {
    this._soundManager.move();
    this._keyboardService.setKeỵ({
      reset: true
    });
    this._tetrisService.pause();
    if (!this._isBrowser) {
      return;
    }
    setTimeout(() => {
      if (confirm('You are having a good game. Are you sure you want to reset?')) {
        this._tetrisService.reset();
      } else {
        this._tetrisService.resume();
      }
      this.keyUpReset();
    });
  }

  @HostListener(`${KeyUp}.${TetrisKeyboard.R}`)
  keyUpReset() {
    this._keyboardService.setKeỵ({
      reset: false
    });
  }
}

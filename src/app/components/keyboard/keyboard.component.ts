import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { ArrowButton } from '@trungk18/interface/ui-model/arrow-button';
import { KeyboardQuery } from '@trungk18/state/keyboard/keyboard.query';

@Component({
  selector: 't-keyboard',
  templateUrl: './keyboard.component.html',
  styleUrls: ['./keyboard.component.scss']
})
export class KeyboardComponent implements OnInit {
  ArrowButton = ArrowButton;
  @Input() filling: number = 0;
  @Output() onMouseDown = new EventEmitter<string>();
  @Output() onMouseUp = new EventEmitter<string>();

  private _pressedMouseKeys = new Set<string>();

  constructor(public keyboardQuery: KeyboardQuery) {}

  ngOnInit(): void {}

  mouseDown(key: string) {
    this._pressedMouseKeys.add(key);
    this.onMouseDown.emit(key);
  }

  mouseUp(key: string) {
    this._pressedMouseKeys.delete(key);
    this.onMouseUp.emit(key);
  }

  mouseLeave(key: string) {
    if (this._pressedMouseKeys.has(key)) {
      this._pressedMouseKeys.delete(key);
      this.onMouseUp.emit(key);
    }
  }

  touchStart(event: TouchEvent, key: string) {
    event.preventDefault();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }
    this.onMouseDown.emit(key);
  }

  touchEnd(event: TouchEvent, key: string) {
    event.preventDefault();
    this.onMouseUp.emit(key);
  }
}

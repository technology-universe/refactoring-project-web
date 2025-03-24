import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'popup-log-right-content',
  templateUrl: './popup-log-right-content.component.html',
  styleUrls: ['./popup-log-right-content.component.scss'],
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class PopupLogRightContentComponent implements OnInit {
  //#region Input, Output

  @Input() dataLog: any = [];
  @Input() fields: any = [];

  @Output() onMoveToCoordinates = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleMoveToCoordinates(shape) {
    this.onMoveToCoordinates.emit(shape);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  isShape(value: any) {
    return value?.coordinates && value?.type;
  }

  isObject(value: any): boolean {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  //#endregion
}

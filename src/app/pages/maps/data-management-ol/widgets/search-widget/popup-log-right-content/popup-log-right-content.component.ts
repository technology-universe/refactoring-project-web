import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';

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

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  isObject(value: any): boolean {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  //#endregion
}

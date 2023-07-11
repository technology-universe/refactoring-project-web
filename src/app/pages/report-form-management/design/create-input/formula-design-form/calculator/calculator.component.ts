import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ObjClassEvent } from '@app/shared/models/layerlist.model';

@Component({
  selector: 'calculator',
  templateUrl: './calculator.component.html',
  styleUrls: ['./calculator.component.scss'],
})
export class CalculatorComponent implements OnInit {
  //#region Input, Output

  @Output() onSelectNumber = new EventEmitter<string>();
  @Output() onSelectOperator = new EventEmitter<string>();
  @Output() onSelectGroupOpen = new EventEmitter<string>();
  @Output() onSelectGroupClose = new EventEmitter<string>();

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

  //#region Data

  //#endregion

  //#region Event

  numClick(val) {
    this.onSelectNumber.emit(val);
  }

  oper(action) {
    this.onSelectOperator.emit(action);
  }

  groupOpen(value) {
    this.onSelectGroupOpen.emit(value);
  }

  groupClose(value) {
    this.onSelectGroupClose.emit(value);
  }

  //#endregion

  //#region Method

  //#endregion
}

import { Component, Input, OnInit } from '@angular/core';
import { ComponentModel, ComponentModelStyle } from '@app/shared/models/component.model';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
})
export class CardComponent implements OnInit {
  //#region Input, Output

  @Input() data: ComponentModel;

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

  //#endregion
}

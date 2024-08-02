import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ComponentModelType } from '@app/shared/enums/component-type.enum';
import { ComponentModel } from '@app/shared/models/component.model';

@Component({
  selector: 'app-element',
  templateUrl: './element.component.html',
  styleUrls: ['./element.component.scss'],
})
export class ElementComponent implements OnInit {
  //#region Input, Output

  @Input() data: ComponentModel;
  @Input() loading: boolean;
  @Input() chartType: string;
  @Input() isConfiguration: boolean;
  @Input() filterCondition: any;

  @Output() onEdit = new EventEmitter<object>();
  @Output() onDelete = new EventEmitter<object>();

  //#endregion

  //#region Constant

  readonly CARD_ELEMENT = ComponentModelType.Card;
  readonly LINE_CHART_ELEMENT = ComponentModelType.LineChart;
  readonly BAR_CHART_ELEMENT = ComponentModelType.BarChart;
  readonly PIE_CHART_ELEMENT = ComponentModelType.PieChart;
  readonly GRID_ELEMENT = ComponentModelType.Grid;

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

  handleEditElement($event) {
    this.onEdit.emit(this.data);
  }

  handleDeleteElement($event) {
    this.onDelete.emit(this.data);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  //#endregion
}

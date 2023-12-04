import { Component, Input, OnInit } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import '@app/core/extensions/string-extension';

@Component({
  selector: 'app-content-view',
  templateUrl: './content-view.component.html',
  styleUrls: ['./content-view.component.scss'],
})
export class ContentViewComponent implements OnInit {
  //#region Input, Output

  @Input() objField: ObjectFieldModel;
  @Input() data: any;
  @Input() value: any;
  @Input() isDetailPage: boolean = false;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#endregion

  //#region Constructor

  constructor(private _basicService: BasicService) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  hasValue() {
    const objFieldCode = this.objField?.code;
    const upperFirstLetterValue = this.data?.[objFieldCode];
    const lowerFirstLetterValue =
      this.data?.[objFieldCode?.toLowerFirstLetter()];
    return this.value || upperFirstLetterValue || lowerFirstLetterValue;
  }

  renderDisplayValue() {
    this.value = this.value ?? this.getDisplayValue();
    const result = this.formatDisplayValue();
    return result;
  }

  getDisplayValue() {
    const objFieldCode = this.objField.code;
    const upperFirstLetterValue = this.data[objFieldCode];
    const lowerFirstLetterValue = this.data[objFieldCode.toLowerFirstLetter()];
    return upperFirstLetterValue ?? lowerFirstLetterValue;
  }

  formatDisplayValue() {
    const dataType = this.objField.dataType;
    const displayValue = this._basicService.formatDisplayValue(
      dataType,
      this.value
    );
    return displayValue;
  }

  //#endregion
}

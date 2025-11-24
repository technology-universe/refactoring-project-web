import {
  Component,
  OnInit,
  Input,
  ViewEncapsulation,
  EventEmitter,
  Output,
} from '@angular/core';

@Component({
  selector: 'popup-log-left-content',
  templateUrl: './popup-log-left-content.component.html',
  styleUrls: ['./popup-log-left-content.component.scss'],
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class PopupLogLeftContentComponent implements OnInit {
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

  getFieldsForTable(tableName: string) {
    let lsField = this.fields[tableName];
    // Lọc bỏ các phần tử có Code là "CreatedAt" hoặc "UpdatedAt"
    lsField = lsField?.filter(
      (field) =>
        field.Code !== 'CreatedAt' &&
        field.Code !== 'UpdatedAt' &&
        field.Code !== 'StatusUpdAt'
    );
    return lsField || [];
  }

  checkHaveValue(data: any, field: any) {
    let value = data[field];
    let check =
      value && value != '' && value != null && value != undefined
        ? true
        : false;
    return check;
  }

  isObjectV2(data: any, field: any): boolean {
    let value = data[field];
    let result = value && typeof value === 'object' && !Array.isArray(value);
    return result;
  }

  returnObjValueInsert(data: any, field: any) {
    let value = data[field];
    return value.Name;
  }

  isArrayV2(data: any, field: any): boolean {
    let value = data[field];
    let result = Array.isArray(value);
    return result;
  }

  returnArrayV2(data: any, field: any) {
    let value = data[field];
    return value;
  }

  mergFieldsForUpdate(data: any) {
    let tblName = data.TableName;
    let lsField = this.fields[tblName];
    lsField = lsField?.filter(
      (field) =>
        field.Code !== 'CreatedAt' &&
        field.Code !== 'UpdatedAt' &&
        field.Code !== 'StatusUpdAt'
    );

    // Lấy danh sách các key của object a
    let keysUpdate = Object.keys(data.Content.after);

    // Lọc các phần tử trong b có CodeOnDb trùng với key trong a
    lsField = lsField?.filter((item) => keysUpdate.includes(item.CodeOnDb));
    let result = this.compareChanges(
      lsField,
      data.Content.before,
      data.Content.after
    );
    return result;
  }

  compareChanges(field: any[], before: any, after: any) {
    return field
      .filter(
        (f) =>
          before[f.CodeOnDb] !== undefined || after[f.CodeOnDb] !== undefined
      )
      .map((f) => ({
        Code: f.Code,
        CodeOnDb: f.CodeOnDb,
        Name: f.Name,
        before: before[f.CodeOnDb] || null,
        after: after[f.CodeOnDb] || null,
      }));
  }

  isObject(value: any): boolean {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  isShape(value: any) {
    return value?.coordinates && value?.type;
  }

  //#endregion
}

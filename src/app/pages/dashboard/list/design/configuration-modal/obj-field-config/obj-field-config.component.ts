import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ComponentTypeModel } from '@app/shared/models/component.model';

@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss'],
})
export class ObjFieldConfigComponent implements OnInit {
  //#region Input, Output

  @ViewChild(SearchboxComponent) _searchbox: SearchboxComponent;
  @ViewChild('objField', { static: false }) set _tableHTML(
    value: ElementRef<HTMLElement>
  ) {
    const element = value?.nativeElement?.querySelector(
      '.active-row.obj-field'
    );
    element?.scrollIntoView();
  }

  @Input() set listObjField(value: ObjectFieldModel[]) {
    this.refreshSearchBox();

    const index = value?.findIndex(
      (objField) => objField.id === this.selectedObjFieldId
    );

    this.page = index > -1 ? Math.floor(index / this.pageSize + 1) : 0;

    this._listObjField = value;

    const selectedObjField = this._listObjField?.[index];
    if (selectedObjField) this.onSelectRow.emit(selectedObjField);
  }
  get listObjField(): ObjectFieldModel[] {
    return this._listObjField?.filter((element) => {
      const searchKeyLowerCase = this.searchKey?.toLowerCase();

      const code = element?.code?.toLowerCase();
      const name = element?.name?.toLowerCase();

      const result =
        code?.includes(searchKeyLowerCase) ||
        name?.includes(searchKeyLowerCase) ||
        searchKeyLowerCase?.includes(code) ||
        searchKeyLowerCase?.includes(name);
      return result;
    });
  }
  @Input() componentType: ComponentTypeModel;
  @Input() selectedObjClassId: string;
  @Input() selectedObjFieldId: string;

  @Output() onSelectRow = new EventEmitter<ObjectFieldModel>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _listObjField: ObjectFieldModel[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  searchKey: string = '';
  pageSize: number = 10;
  page: number = 1;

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

  handleSelectRow($event) {
    const objField = $event as ObjectFieldModel;
    if (!objField) return;

    this.selectedObjFieldId = objField.id;
    this.onSelectRow.emit(objField);
  }

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this.page = 1;
  }

  //#endregion

  //#region Method

  getAggregateType(objField: ObjectFieldModel) {
    return ['double', 'float', 'long', 'int'].includes(objField?.dataType)
      ? 'Tính tổng'
      : 'Đếm số lượng';
  }

  checkActiveObjField(objField: ObjectFieldModel) {
    return this.selectedObjFieldId === objField?.id;
  }

  refreshSearchBox() {
    this.searchKey = '';
    this._searchbox?.refresh();
  }

  //#endregion
}

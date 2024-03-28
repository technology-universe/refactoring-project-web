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
  selector: 'multi-obj-field-config',
  templateUrl: './multi-obj-field-config.component.html',
  styleUrls: ['./multi-obj-field-config.component.scss'],
})
export class MultiObjFieldConfigComponent implements OnInit {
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
    if (this.selectedObjClassId !== this.currentObjClassId) {
      this.page = 1;
      this._listObjField = value;
      return;
    }

    const selectedObjFieldCode = this.listSelectedObjFieldCode?.[0];
    const index = value?.findIndex(
      (objField) => objField.code === selectedObjFieldCode
    );

    this.page = index > -1 ? Math.floor(index / this.pageSize + 1) : 0;

    this._listObjField = value?.map((item) => {
      item.active = this.listSelectedObjFieldCode?.includes(item?.code);
      return item;
    });

    const listSelectedObjField = this.listObjField?.filter(
      (objField) => objField?.active
    );
    if (
      listSelectedObjField?.length === this.listSelectedObjFieldCode?.length
    ) {
      this.onSelectRows.emit(listSelectedObjField);
    }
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
  @Input() currentObjClassId: string;
  @Input() listSelectedObjFieldCode: string[];

  @Output() onSelectRows = new EventEmitter<ObjectFieldModel[]>();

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

  handleSelectRow(objField) {
    objField.active = !objField.active;
    const listSelectedObjField = this._listObjField?.filter(
      (objField) => objField?.active
    );
    this.onSelectRows.emit(listSelectedObjField);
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
    return objField?.active;
  }

  refreshSearchBox() {
    this.searchKey = '';
    this._searchbox?.refresh();
  }

  //#endregion
}

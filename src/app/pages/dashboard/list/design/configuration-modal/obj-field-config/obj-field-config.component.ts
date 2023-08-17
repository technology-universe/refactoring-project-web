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
import {
  LayerFieldsModel,
  ObjClassEvent,
} from '@shared/models/layerlist.model';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { ObjectFieldModel } from '@app/shared/models/main.model';

@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss'],
})
export class ObjFieldConfigComponent implements OnInit {
  //#region Input, Output

  @ViewChild('objField', { static: false }) set _tableHTML(
    value: ElementRef<HTMLElement>
  ) {
    const element = value?.nativeElement?.querySelector('.active-row');
    element?.scrollIntoView();
  }
  @ViewChild(SearchboxComponent) _searchbox: SearchboxComponent;

  @Input() set listObjField(value: ObjectFieldModel[]) {
    this.refreshSearchBox();

    const index = value?.findIndex(
      (objField) => objField.id === this.selectedObjField?.id
    );
    this.selectedObjField = value[index];

    this.page = index > -1 ? Math.floor(index / this.pageSize + 1) : 0;

    this._listObjField = value;
  }
  get listObjField(): ObjectFieldModel[] {
    return this._listObjField;
  }
  @Input() set selectedObjField(value: ObjectFieldModel) {
    this._selectedObjField = value;
  }
  get selectedObjField(): ObjectFieldModel {
    return this._selectedObjField;
  }

  @Output() onSelectRow = new EventEmitter<ObjClassEvent>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _listObjField: ObjectFieldModel[] = [];
  private _selectedObjField: ObjectFieldModel;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  searchKey: string = '';
  //pagination
  pageSize: number = 10;
  page: number = 1;

  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngAfterViewInit(): void {}

  //#endregion

  //#region Data

  //#endregion

  //#region Event

  handleSelectRow(objField) {
    this.selectedObjField = objField;
    this.onSelectRow.emit(objField);
  }

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this.page = 1;
  }

  //#endregion

  //#region Method

  checkActiveObjField(objField: ObjectFieldModel) {
    return this.selectedObjField?.code === objField?.code;
  }

  refreshSearchBox() {
    this.searchKey = '';
    this._searchbox?.refresh();
  }

  //#endregion
}

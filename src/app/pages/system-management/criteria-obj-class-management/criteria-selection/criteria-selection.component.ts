import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjFieldV2Model } from '@app/shared/models/main.model';
import { ListPagingModel } from '@app/shared/models/global.model';

@Component({
  selector: 'criteria-selection',
  templateUrl: './criteria-selection.component.html',
  styleUrls: ['./criteria-selection.component.scss']
})
export class CriteriaSelectionComponent implements OnInit {
  //#region Input, Output

  @Input() selectedObjField: ObjFieldV2Model;
  @Input()
  set listObjField(value: ObjFieldV2Model[]) {
    this.pageIndex = 1;
    this._listObjFieldV2 = value;
  }
  get listObjField(): ObjFieldV2Model[] {
    const searchList = !this.searchKey
      ? this._listObjFieldV2
      : this._listObjFieldV2.filter(
          (objFieldV2) =>
            this.includeString(objFieldV2.code, this.searchKey) ||
            this.includeString(objFieldV2.name, this.searchKey) ||
            this.includeString(objFieldV2.nameEn, this.searchKey)
        );

    const result = searchList ?? [];
    return result;
  }

  @Output() onSelected = new EventEmitter<ObjFieldV2Model>();
  @Output() onChangePage = new EventEmitter<number>();
  @Output() onSearch = new EventEmitter<string>();

  //#endregion

  //#region Variable

  private _listObjFieldV2: ObjFieldV2Model[];

  // scrollbar
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  // Pagination
  pageIndex: number = 1;
  pageSize: number = 10;
  searchKey: string = '';

  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSelect($event) {
    this.selectedObjField = $event as ObjFieldV2Model;
    if (!this.selectedObjField) return;
    
    this.onSelected.emit(this.selectedObjField);
  }

  handleChangePage($event) {
    this.pageIndex = $event as number;
    // this.onChangePage.emit(this.pageIndex);
  }

  handleSearch($event) {
    this.pageIndex = 1;
    this.searchKey = decodeURIComponent($event.search_string);
    // this.onSearch.emit(this.searchKey);
  }

  //#endregion

  //#region Method

  activeObjField($event): boolean {
    const data = $event as ObjFieldV2Model;
    if (!data || !this.selectedObjField) return false;

    return data.id === this.selectedObjField.id;
  }

  includeString(str1, str2): boolean {
    if (!str1 || !str2) return false;

    const str1LC = str1.toLowerCase();
    const str2LC = str2.toLowerCase();
    return str1LC.includes(str2LC);
  }

  //#endregion
}

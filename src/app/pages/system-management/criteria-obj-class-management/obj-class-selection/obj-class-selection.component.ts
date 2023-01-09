import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjClassV2Model } from '@app/shared/models/main.model';
import { ListPagingModel } from '@app/shared/models/global.model';

@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss'],
})
export class ObjClassSelectionComponent implements OnInit {
  //#region Input, Output

  @Input()
  set listObjClassPaging(value: ListPagingModel) {
    this.listObjClass = value?.content ?? [];
    this.pageIndex = value?.pageIndex ?? 1;
    this.pageSize = value?.pageSize ?? 10;
    this.totalElements = value?.totalElements ?? 0;
  }

  @Output() onSelected = new EventEmitter<ObjClassV2Model>();
  @Output() onChangePage = new EventEmitter<number>();
  @Output() onSearch = new EventEmitter<string>();

  //#endregion

  //#region Variable

  private _selectedObjClass: ObjClassV2Model;

  // scrollbar
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  // Pagination
  listObjClass: ObjClassV2Model[] = [];
  pageIndex: number = 1;
  pageSize: number = 10;
  totalElements: number = 0;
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
    const selectedObjClass = $event as ObjClassV2Model;
    if (!selectedObjClass) return;

    this._selectedObjClass = selectedObjClass;
    this.onSelected.emit(selectedObjClass);
  }

  handleChangePage($event) {
    this.pageIndex = $event as number;
    this.onChangePage.emit(this.pageIndex);
  }

  handleSearch($event) {
    this.pageIndex = 1;
    this.searchKey = decodeURIComponent($event.search_string);
    this.onSearch.emit(this.searchKey);
  }

  //#endregion

  //#region Method

  activeObjClass($event): boolean {
    const data = $event as ObjClassV2Model;
    if (!data || !this._selectedObjClass) return false;

    return data.id === this._selectedObjClass.id;
  }

  //#endregion
}

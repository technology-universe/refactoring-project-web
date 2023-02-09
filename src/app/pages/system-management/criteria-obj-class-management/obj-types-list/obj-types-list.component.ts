import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjFieldV2Model, ObjTypeV2Model } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'obj-types-list',
  templateUrl: './obj-types-list.component.html',
  styleUrls: ['./obj-types-list.component.scss'],
})
export class ObjTypesListComponent implements OnInit {
  //#region Input, Output
  
  @Input()
  set listObjType(value: ObjTypeV2Model[]) {
    this.pageIndex = 1;
    this._listObjType = value;
  }
  get listObjType(): ObjTypeV2Model[] {
    const searchList = !this.searchKey
      ? this._listObjType
      : this._listObjType.filter(
          (objFieldV2) =>
            this.includeString(objFieldV2.code, this.searchKey) ||
            this.includeString(objFieldV2.name, this.searchKey)
        );

    const result = searchList ?? [];
    return result;
  }

  @Output() onCreate = new EventEmitter();
  @Output() onUpdate = new EventEmitter<ObjTypeV2Model>();
  @Output() onDelete = new EventEmitter<string>();

  //#endregion

  //#region Variable

  private _listObjType: ObjTypeV2Model[];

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

  handleSearch($event) {
    this.pageIndex = 1;
    this.searchKey = decodeURIComponent($event.search_string);
  }

  handleChangePage($event) {
    this.pageIndex = $event as number;
  }

  handleCreate() {
    this.onCreate.emit();
  }

  handleUpdate($event) {
    const data = $event as ObjTypeV2Model;
    if (!data) return;

    this.onUpdate.emit(data);
  }

  handleDelete($event) {
    const data = $event as ObjTypeV2Model;
    if (!data?.id) return;

    this.onDelete.emit(data?.id);
  }

  //#endregion

  //#region Method

  includeString(str1, str2): boolean {
    if (!str1 || !str2) return false;

    const str1LC = str1.toLowerCase();
    const str2LC = str2.toLowerCase();
    return str1LC.includes(str2LC);
  }

  //#endregion
}

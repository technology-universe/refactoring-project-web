import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  Input,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CreateObjClassComponent } from './create/create.component';
import { ObjClassV2Model } from '@app/shared/models/main.model';

@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss'],
})
export class ObjClassSelectionComponent implements OnInit {
  //#region Input, Output

  @Input()
  set listObjClass(value: ObjClassV2Model[]) {
    this._listObjClass = value;
  }
  get listObjClass(): ObjClassV2Model[] {
    const result = !this.searchKey
      ? this._listObjClass
      : this._listObjClass.filter(
          (groupObjClass) =>
            this.includeString(groupObjClass.code, this.searchKey) ||
            this.includeString(groupObjClass.name, this.searchKey) ||
            this.includeString(groupObjClass.nameEn, this.searchKey)
        );
    return result ?? [];
  }

  @Output() onCreate = new EventEmitter();
  @Output() onUpdate = new EventEmitter<ObjClassV2Model>();
  @Output() onDelete = new EventEmitter<string>();
  @Output() onSelected = new EventEmitter<ObjClassV2Model>();

  @ViewChild(CreateObjClassComponent) createModal: CreateObjClassComponent;

  //#endregion

  //#region Variable

  private _listObjClass: ObjClassV2Model[];
  private _selectedObjClass: ObjClassV2Model;

  // scrollbar
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  // pagination
  page: number = 1;
  pageSize: number = 10;

  // search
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
    const selectedGroupObjClass = $event as ObjClassV2Model;
    if (!selectedGroupObjClass) return;

    this._selectedObjClass = selectedGroupObjClass;
    this.onSelected.emit(selectedGroupObjClass);
  }

  handleChangePage($event) {
    this.page = $event as number;
  }

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this.page = 1;
  }

  handleCreate() {
    this.onCreate.emit();
  }

  handleUpdate($event) {
    const data = $event as ObjClassV2Model;
    this.onUpdate.emit(data);
  }

  handleDelete($event) {
    const data = $event as ObjClassV2Model;
    this.onDelete.emit(data.id);
  }

  //#endregion

  //#region Method

  activeObjClass($event): boolean {
    const data = $event as ObjClassV2Model;
    if (!data || !this._selectedObjClass) return false;

    return data.id === this._selectedObjClass.id;
  }

  includeString(str1, str2): boolean {
    if (!str1 || !str2) return false;

    const str1LC = str1.toLowerCase();
    const str2LC = str2.toLowerCase();
    return str1LC.includes(str2LC);
  }

  //#endregion
}

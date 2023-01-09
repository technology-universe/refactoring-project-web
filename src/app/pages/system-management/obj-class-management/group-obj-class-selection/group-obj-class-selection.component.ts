import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  Input,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CreateComponent } from './create/create.component';
import { GroupObjClassModel } from '@app/shared/models/main.model';

@Component({
  selector: 'group-obj-class-selection',
  templateUrl: './group-obj-class-selection.component.html',
  styleUrls: ['./group-obj-class-selection.component.scss'],
})
export class GroupObjClassSelectionComponent implements OnInit {
  //#region Input, Output

  @Input()
  set listGroupObjClass(value: GroupObjClassModel[]) {
    this._listGroupObjClass = value;
  }
  get listGroupObjClass(): GroupObjClassModel[] {
    const searchList = !this.searchKey
      ? this._listGroupObjClass
      : this._listGroupObjClass.filter(
          (groupObjClass) =>
            this.includeString(groupObjClass.code, this.searchKey) ||
            this.includeString(groupObjClass.name, this.searchKey) ||
            this.includeString(groupObjClass.nameEn, this.searchKey)
        );

    const result = searchList ?? [];
    return [this._otherGroupObjClass, ...result];
  }

  @Output() onCreate = new EventEmitter();
  @Output() onUpdate = new EventEmitter<GroupObjClassModel>();
  @Output() onDelete = new EventEmitter<string>();
  @Output() onSelected = new EventEmitter<GroupObjClassModel>();

  @ViewChild(CreateComponent) createModal: CreateComponent;

  //#endregion

  //#region Variable

  private _otherGroupObjClass: GroupObjClassModel = {
    id: 'other',
    seq: -1,
    code: 'other',
    name: 'Nhóm khác',
    nameEn: 'Other',
  };
  private _listGroupObjClass: GroupObjClassModel[];
  private _selectedGroupObjClass: GroupObjClassModel;

  // scrollbar
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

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
    const selectedGroupObjClass = $event as GroupObjClassModel;
    if (!selectedGroupObjClass) return;

    this._selectedGroupObjClass = selectedGroupObjClass;
    this.onSelected.emit(selectedGroupObjClass);
  }

  handleChangePage($event) {
    this.page = $event as number;
  }

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this.page = 1;
  }

  // handleCreate() {
  //   this.onCreate.emit();
  // }

  // handleUpdate($event) {
  //   const data = $event as GroupObjClassModel;
  //   this.onUpdate.emit(data);
  // }

  // handleDelete($event) {
  //   const data = $event as GroupObjClassModel;
  //   this.onDelete.emit(data.id);
  // }

  //#endregion

  //#region Method

  activeGroupObjClass($event): boolean {
    const data = $event as GroupObjClassModel;
    if (!data || !this._selectedGroupObjClass) return false;

    return data.id === this._selectedGroupObjClass.id;
  }

  includeString(str1, str2): boolean {
    if (!str1 || !str2) return false;

    const str1LC = str1.toLowerCase();
    const str2LC = str2.toLowerCase();
    return str1LC.includes(str2LC);
  }

  //#endregion
}

import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  Input,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { ObjClassEvent } from '@shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjClassModel } from '@app/shared/models/user-permission.model';

@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss'],
})
export class ObjClassSelectionComponent implements OnInit {
  //#region Input, Output

  @ViewChild('objClass', { static: false }) set _tableHTML(
    value: ElementRef<HTMLElement>
  ) {
    const element = value?.nativeElement?.querySelector(
      '.active-row.obj-class'
    );
    element?.scrollIntoView();
  }

  @Input() set listObjClass(value: ObjClassModel[]) {
    this._listObjClass = value;
  }
  get listObjClass() {
    return this._listObjClass?.filter((element) => {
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
  @Input() selectedObjClassId: string;

  @Output() onSelectedObjClass = new EventEmitter<ObjClassEvent>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _listObjClass: ObjClassModel[];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = '';

  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const index = this.listObjClass?.findIndex(
      (objClass) => objClass.id === this.selectedObjClassId
    );

    this.page = index > -1 ? Math.floor(index / this.pageSize + 1) : 1;

    const selectedObjClass = this.listObjClass[index];
    const data = {
      objClass: selectedObjClass,
    } as ObjClassEvent;
    this.onSelectedObjClass.emit(data);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Event

  handleSelect($event) {
    const objClass = $event as ObjClassModel;
    if (!objClass) return;

    this.selectedObjClassId = objClass.id;
    const data = {
      objClass: objClass,
    } as ObjClassEvent;
    this.onSelectedObjClass.emit(data);
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = decodeURIComponent($event.search_string);
  }

  //#endregion

  //#region Method

  checkActiveObjClass(objClass: ObjClassModel) {
    return this.selectedObjClassId === objClass?.id;
  }

  checkAvatarUrl(str: string) {
    return !!str;
  }

  //#endregion
}

import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  Input,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ObjClassEvent, ObjTypeModel } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjClassModel } from '@app/shared/models/user-permission.model';

@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss'],
})
export class ObjClassSelectionComponent implements OnInit {
  //#region Input, Output

  @ViewChild('objClass', { static: false }) _tableHTML: ElementRef<HTMLElement>;

  @Input() set selectedObjClass(value: ObjClassModel) {
    this._selectedObjClass = value;
  }
  get selectedObjClass(): ObjClassModel {
    return this._selectedObjClass;
  }

  @Input() set listObjClass(value: ObjClassModel[]) {
    this._listObjClass = value;
  }
  get listObjClass() {
    return this._listObjClass.filter((element) => {
      const searchKeyLowerCase = this.searchKey?.toLowerCase();

      const code = element?.code?.toLowerCase();
      const name = element?.name?.toLowerCase();

      const result =
        code.includes(searchKeyLowerCase) ||
        name.includes(searchKeyLowerCase) ||
        searchKeyLowerCase.includes(code) ||
        searchKeyLowerCase.includes(name);
      return result;
    });
  }

  @Output() onSelectedObjClass = new EventEmitter<ObjClassEvent>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _listObjClass: ObjClassModel[];
  private _selectedObjClass: ObjClassModel;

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
    const data = {
      objClass: this.selectedObjClass,
    } as ObjClassEvent;
    this.onSelectedObjClass.emit(data);

    const index = this.listObjClass?.findIndex(
      (objClass) => objClass.id === this.selectedObjClass?.id
    );

    this.page = index > -1 ? Math.floor(index / this.pageSize + 1) : 1;
  }

  ngAfterViewInit(): void {
    const element =
      this._tableHTML?.nativeElement?.querySelector('.active-row');
    element?.scrollIntoView();
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Event

  handleSelect(objClass: ObjClassModel) {
    this.selectedObjClass = objClass;
    //publish event
    let data = {
      objClass: this.selectedObjClass,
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
    if (this.selectedObjClass) {
      if (objClass.subCode) {
        if (
          this.selectedObjClass.code == objClass.code &&
          this.selectedObjClass.subCode == objClass.subCode
        )
          return true;
        else return false;
      } else {
        if (this.selectedObjClass.code == objClass.code) return true;
        else return false;
      }
    } else return false;
  }

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  //#endregion
}

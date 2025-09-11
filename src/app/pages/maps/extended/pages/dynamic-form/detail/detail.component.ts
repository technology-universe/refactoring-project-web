import { Component, OnInit } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { FieldsService } from '@app/core/services/fields/fields.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';
  readonly ROUTE_DYNAMIC_FORM = this.ROUTE_EXTEND_ROOT + '/dynamic-form';

  //#endregion

  //#region Variable

  dynamicParentObjClassCode: string;
  dynamicParentObjCode: string;
  dynamicObjClassCode: string;
  dynamicObjClass: LayerListModel = new LayerListModel();
  dynamicObjFields: ObjFieldDynModel[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataId: string = '';
  showingData: any;

  //#endregion

  //#region Constructor

  constructor(
    private _dynamicService: DynamicService,
    private _fieldsService: FieldsService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dynamicParentObjClassCode = params.parentCode;
      this.dynamicParentObjCode = params.parentObjCode;
      this.dynamicObjClassCode = params.code;
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    combineLatest([
      // this._loadObjClass(),
      this._loadObjFields(),
      this._loadData(),
    ]).subscribe(
      (rs) => {
        // this._basicService.convertViewDataToEditData(
        //   this.showingData,
        //   this.dynamicObjFields
        // );
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleBack($event) {
    this.back();
  }

  //#endregion

  //#region Data

  private _loadObjFields() {
    return this._fieldsService
      .getListObjectField('seqNum', 'asc', this.dynamicObjClassCode, '', '')
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.dynamicObjFields = result.data;
            this.dynamicObjFields = this.dynamicObjFields.filter(
              (objField) =>
                objField?.componentUI && objField?.[ObjectFieldShowType.View]
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadData() {
    return this._dynamicService
      .getObjectById(this.dataId, this.dynamicObjClassCode, '', '')
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
          }
        })
      );
  }

  //#endregion

  //#region Method

  back() {
    const urls = [
      this.ROUTE_DYNAMIC_FORM,
      this.dynamicParentObjClassCode,
      this.dynamicParentObjCode,
      this.dynamicObjClassCode,
    ];
    this._basicService.backToPreviousPage(
      urls?.filter((item) => item !== undefined && item !== null)?.join('/')
    );
  }

  getObjClassName() {
    const objClass = this._basicService?.listObjClass?.find(
      (item) => item.code === this.dynamicObjClassCode
    );
    return objClass?.name;
  }

  //#endregion
}

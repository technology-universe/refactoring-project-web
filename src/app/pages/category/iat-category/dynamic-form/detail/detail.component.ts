import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { BasicService } from '@app/core/services/basic/basic.service';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { MainService } from '@app/core/services/main/main.service';
import { FuncModuleModel } from '@app/pages/system-management/shared/models/permission.model';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import {
  ObjectFieldModel,
  ObjClassV2Model,
} from '@app/shared/models/main.model';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  // private readonly _PARENT_MENU = 'category-dynamic/industry-and-trade/dyn';
  private readonly _PARENT_MENU = 'category/industry-and-trade/dyn';

  //#endregion

  //#region Variable

  notShowingFields: string[] = PopupConfig.notShowingDynamicFields;

  dataId: string;
  listObjField: ObjectFieldModel[] = [];
  showingData: any;

  // format lớp + doanh nghiệp được chọn
  funcModuleCode: string = FuncModuleCode.FMITCA;
  objClassCode: string;
  objClassSubCode: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _dynamicService: DynamicService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.objClassCode = params.code;
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadListObjField();
  }

  //#endregion

  //#region Event

  handleBack() {
    this.back();
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    if (!this.objClassCode) return;

    this._dynamicService
      .getListViewObjectField('seqNum', 'asc', this.objClassCode, 'true')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjField = result.data;
            this._loadData();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadData() {
    if (!this.dataId || !this.objClassCode || !this.funcModuleCode) return;

    this._dynamicService
      .getObjectById(
        this.dataId,
        this.objClassCode,
        this.objClassSubCode,
        this.funcModuleCode
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.showingData = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  back() {
    this._basicService.backToPreviousPage(this._PARENT_MENU);
  }

  formatDate(date: string) {
    return Basic.formatDate(date);
  }

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  //#endregion
}

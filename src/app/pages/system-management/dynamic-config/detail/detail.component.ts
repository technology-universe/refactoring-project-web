import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { MainService } from '@app/core/services/main/main.service';
import {
  ObjClassV2Model,
  ObjectFieldModel,
} from '@app/shared/models/main.model';
import { FuncModuleModel } from '../../shared/models/permission.model';
import { PopupConfig } from '@app/reused/shared/config/popup.config';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal;

  //#endregion

  //#region Constant

  readonly PARENT_MENU = '/system-management/dynamic-config';

  //#endregion

  //#region Variable

  notShowingFields: string[] = PopupConfig.notShowingDynamicFields;

  dataId: string;
  listObjField: ObjectFieldModel[] = [];
  showingData: any;

  // format lớp + doanh nghiệp được chọn
  funcModule: FuncModuleModel;
  objClass: ObjClassV2Model;

  //delete modal
  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _routerService: Router,
    private _dynamicService: DynamicService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
    this._activatedRoute.queryParams.subscribe((data) => {
      if (data?.funcModuleCode) {
        this.funcModule = {
          code: data?.funcModuleCode,
        } as FuncModuleModel;
      }

      if (data?.objClassCode) {
        this.objClass = {
          code: data?.objClassCode,
          subCode: data?.objSubClassCode ?? '',
        } as ObjClassV2Model;
      }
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

  handleGoToEditPage() {
    if (!this.dataId) return;

    if (!this.funcModule?.code) {
      this._toastrService.warning('Vui lòng chọn phân hệ');
      return;
    }

    if (!this.objClass?.code) {
      this._toastrService.warning('Vui lòng chọn lớp đối tượng');
      return;
    }

    this._routerService.navigate([`${this.PARENT_MENU}/update`, this.dataId], {
      queryParams: {
        objClassCode: this.objClass?.code ?? '',
        objClassSubCode: this.objClass?.subCode ?? '',
        funcModuleCode: this.funcModule?.code ?? '',
      },
    });
  }

  handleOpenDeleteModal() {
    this.deleteModal.open(this.dataId);
  }

  handleSubmitDelete(id) {
    if (!id) return;
    this._delete(id);
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    if (!this.objClass?.code) return;

    this._mainService
      .getListObjFieldDynView(
        'seqNum',
        'asc',
        this.objClass?.code
      )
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
    if (!this.dataId || !this.objClass?.code || !this.funcModule?.code) return;

    this._dynamicService
      .getObjClassById(
        this.dataId,
        this.objClass?.code,
        this.objClass?.subCode ?? '',
        this.funcModule?.code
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

  private _delete(id) {
    if (!this.funcModule?.code || !this.objClass?.code) return;

    this._dynamicService
      .deleteObjClass(
        id,
        this.objClass?.code,
        this.objClass?.subCode ?? '',
        this.funcModule?.code
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
            this.deleteModal.close();
            this.back();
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
    this._basicService.backToPreviousPage(this.PARENT_MENU);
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

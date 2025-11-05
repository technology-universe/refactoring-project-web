import { Component, OnInit } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { BaseApiService } from '@app/core/services/dynamic/base-api.service';
import { takeUntilDestroyed } from '@app/core/utils/take-until-destroyed';
import { BaseUploadFileOutputModel } from '@app/reused/base-upload-file/base-upload-file.model';
import { environment } from '@env/environment';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant
  API_SYSTEM = environment.SYSTEM_API_URL;
  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';
  readonly ROUTE_DYNAMIC_FORM = this.ROUTE_EXTEND_ROOT + '/dynamic-form';

  //#endregion

  //#region Variable

  dynamicParentObjClassCode: string;
  dynamicParentObjCode: string;
  dynamicObjClassCode: string;
  dynamicObjClass: LayerListModel = new LayerListModel();
  dynamicObjFields: ObjFieldDynModel[] = [];

  isCreatePage: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  dataId: string = '';
  showingData: any;
  baseUploadFileOutputs: BaseUploadFileOutputModel[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _dynamicService: DynamicService,
    private _fieldsService: FieldsService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private baseApiService: BaseApiService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dynamicParentObjClassCode = params.parentCode;
      this.dynamicParentObjCode = params.parentObjCode;
      this.dynamicObjClassCode = params.code;
      this.dataId = params.id;
      this.isCreatePage = !this.dataId;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    combineLatest(
      [
        // this._loadObjClass(),
        this._loadObjFields(),
        !this.isCreatePage ? this._loadData() : null,
      ].filter(Boolean)
    ).subscribe(
      (rs) => {
        // if (!this.isCreatePage) {
        //   this._basicService.convertViewDataToEditData(
        //     this.showingData,
        //     this.dynamicObjFields
        //   );
        // }
        this.filterNotInputFields();
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleSubmitData() {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObject(this._returnData);

      if (this.dynamicParentObjClassCode) {
        data[this.dynamicParentObjClassCode + 'Code'] =
          this.dynamicParentObjCode;
      }

      if (this.isCreatePage) this._create(data);
      else this._update(this.dataId, data);
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
  }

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
            this.dynamicObjFields = result.data.filter(
              (item) =>
                (this.isCreatePage && item?.[ObjectFieldShowType.Create]) ||
                (!this.isCreatePage && item?.[ObjectFieldShowType.Update])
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

  private _create(data: any) {
    this._dynamicService
      .createObject(this.dynamicObjClassCode, '', '', data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const id = result.data.Id ? result.data.Id : result.data.id;
            this.processBaseUploadFile(id);
            this._toastrService.success(
              this._translateService.instant('global_create_success')
            );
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

  private _update(id: string, data: any) {
    this._dynamicService
      .updateObject(id, this.dynamicObjClassCode, '', '', data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.processBaseUploadFile(id);
            this._toastrService.success(
              this._translateService.instant('global_update_success')
            );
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

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.dynamicObjFields,
      []
    );
  }

  getObjClassName() {
    const objClass = this._basicService?.listObjClass?.find(
      (item) => item.code === this.dynamicObjClassCode
    );
    return objClass?.name;
  }

  //#endregion

  onBaseUploadFilesChange($event: BaseUploadFileOutputModel[]) {
    this.baseUploadFileOutputs = $event;
  }

  processBaseUploadFile(objId: string) {
    this.baseUploadFileOutputs.forEach(obj => {
      this.callApiUploadFile(obj, objId);
    });
  }

  callApiUploadFile(output: BaseUploadFileOutputModel, objId: string) {
    if (output.addList.length <= 0 && output.deleteList.length <= 0) return;
    let files: File[] = [];
    let nameAlias = '';
    output.addList.forEach(obj => {
      if (obj.file) {
        files.push(obj.file as File);
        nameAlias += (obj.name ?? '') + '|';
      }
    });
    if (nameAlias != '') nameAlias = nameAlias.substring(0, nameAlias.length - 1);
    if (files.length > 0) {
      this.baseApiService.uploadFile(files, output.fileTypeCode, objId, nameAlias).pipe(takeUntilDestroyed(this)).subscribe({ next: (resp) => {
        let result = resp as ApiReturnModel;
        if (result.code === 0) {
          this._toastrService.success(this._translateService.instant("global_upload_file_success"));
        } else {
          this._toastrService.error(result.message);
        }
      },error: err => {
        this._toastrService.error(err.message);
      }});
    }
    if (output.deleteList.length > 0) {
      this.baseApiService.deleteMultiple(this.API_SYSTEM, 'SysFile', output.deleteList, '?fileTypeCode=' + output.fileTypeCode).pipe(takeUntilDestroyed(this)).subscribe({ next: (resp) => {
        let result = resp as ApiReturnModel;
        if (result.code !== 0) {
          this._toastrService.error(result.message);
        }
      },error: err => {
        this._toastrService.error(err.message);
      }});
    }
  }
}

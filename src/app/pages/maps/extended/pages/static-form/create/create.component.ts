import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output
  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';

  //#endregion

  //#region Variable

  get objClass() {
    return this._basicService?.listObjClass?.find(
      (objClass) => objClass.code === this.objClassCode
    );
  }
  objClassCode: string;
  objFields: ObjFieldDynModel[] = [];

  isCreatePage: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};
  fileType = 'NewRuralCriteria04';
  attachedFiles: any[] = [];
  dataId: string = '';
  showingData: any;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _extendedDataService: ExtendedDataService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.objClassCode = params.code;
      this.dataId = params.id;
      this.isCreatePage = !this.dataId;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    combineLatest(
      [
        this._loadObjFields(),
        !this.isCreatePage ? this._loadData() : null,
      ].filter(Boolean)
    ).subscribe(
      (rs) => {
        if (!this.isCreatePage) {
          // this._basicService.convertViewDataToEditData(
          //   this.showingData,
          //   this.objFields
          // );
        }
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
      if (this.checkObjClassCode(this.objClassCode)) {
        const files =
          this.attachedFiles?.map((attachedFiles) => ({
            FileName: attachedFiles.fileName,
            Name: attachedFiles.name,
            FileSize: attachedFiles.fileSize.toString(),
            FileType: this.fileType,
            FileURL: attachedFiles.downloadFileURI,
          })) ?? [];
        data['files'] = files;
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
  handleOpenAttachedFilesModal($event) {
    const modalTitle = 'Đính kèm file';
    const title = '';
    const subTitle = '';
    this._attachFileModal.open(modalTitle, title, subTitle);
  }

  handleSubmitAttachedFiles($event) {
    this.attachedFiles = [...$event];
  }

  //#endregion

  //#region Data

  private _loadObjFields() {
    return this._extendedDataService
      .getListObjFieldsByCode(this.objClassCode)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = this.filterObjFields(result.data);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadData() {
    return this._extendedDataService
      .getDetailById(this.objClassCode, this.dataId)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
          }
        })
      );
  }

  private _create(data) {
    this._extendedDataService.createData(this.objClassCode, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_create_success')
          );
          this.back();
          this.attachedFiles = [];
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

  private _update(id: string, data) {
    this._extendedDataService.updateData(this.objClassCode, id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
          this.back();
          this.attachedFiles = [];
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
    const urls = [this.ROUTE_EXTEND_ROOT, this.objClassCode];
    this._basicService.backToPreviousPage(
      urls?.filter((item) => item !== undefined && item !== null)?.join('/')
    );
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      []
    );
  }

  filterObjFields(objFields) {
    return Basic.filterObjFields(
      objFields,
      this.isCreatePage
        ? ObjectFieldShowType.Create
        : ObjectFieldShowType.Update
    );
  }

  checkObjClassCode(code: string) {
    if (code == 'NewRuralCriteria04') return true;
    return false;
  }

  //#endregion
}

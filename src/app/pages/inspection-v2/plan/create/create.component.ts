import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { MainService } from '@core/services/main/main.service';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadModalV2Component } from '@app/reused/file-upload-modal-v2/file-upload-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild(FileUploadModalV2Component)
  _uploadFileModal: FileUploadModalV2Component;

  //#endregion

  //#region Constant

  readonly FILE_TYPE = 'InspectionDoc';

  //#endregion

  //#region Variable

  code: string = 'InspectionPlanV2';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  modalTitle: string = 'Tải tập tin';
  title: string = '';
  subTitle: string = '';
  fileInfoUploaded: FilesUploadModelV2[] = [];

  _notShowingEditorFields: string[] = ['createdat', 'updatedat', 'id', 'code'];

  dataId: string = '';
  showingData: InspectionPlanModel = new InspectionPlanModel();

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _planService: PlanService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.checkPageType();
  }

  //#endregion

  //#region Data

  private _loadObjFields() {
    this._mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          if (this.isCreatePage) {
            this.showingData = new InspectionPlanModel();
            this.filterNotInputFields();
          } else {
            this._loadData(this.dataId);
          }
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  private _loadData(id: string) {
    this._planService.readInspectionPlanV2(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.fileInfoUploaded = this.showingData.files;
          this.filterNotInputFields();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  private _create(data) {
    this._planService.createInspectionPlanV2(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-plan-create_success')
          );
          this.handleBack();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  private _update(id: string, data) {
    this._planService.updateInspectionPlanV2(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-plan-update_success')
          );
          this.handleBack();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleBack() {
    this._basicService.backToPreviousPage(`inspection-v2/plan`);
  }

  handleFormChange($event) {
    this._returnData = $event;
  }


  handleSubmit() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);

      let filesUpload = [];
      for (let item of this.fileInfoUploaded) {
        let itemFile = {
          InspectionCode: data['Code'],
          FileName: item.fileName,
          Name: item.name,
          FileSize: item.fileSize.toString(),
          FileType: this.FILE_TYPE,
          FileURL: item?.downloadFileURI ?? item?.fileURL,
        };
        filesUpload.push(itemFile);
      }
      data['Files'] = filesUpload;
      if (this.isCreatePage) this._create(data);
      else this._update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  handleUploadFile($event) {
    this.fileInfoUploaded = [...$event];
  }

  handleOpenUploadFileModal() {
    this._uploadFileModal.open(this.modalTitle, this.title, this.subTitle);
  }

  //#endregion

  //#region Method

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
    } else {
      this.isCreatePage = true;
    }
    this._loadObjFields();
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      this._notShowingEditorFields
    );
  }

  //#endregion
}

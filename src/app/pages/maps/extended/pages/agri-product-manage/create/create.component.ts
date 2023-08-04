import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { AgriProductManageModel } from '../../../shared/models/extended-data.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { FieldsService } from '@core/services/fields/fields.service';
import { BaseEntModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadFullModalComponent } from '../../../reused/file-upload-full-modal/file-upload-full-modal.component';
import { ChangeAvatarModalComponent } from '@app/reused/change-avatar-modal/change-avatar-modal.component';
import { LevelCertificationProductModalComponent } from '../../../reused/level-certification-product-modal/level-certification-product-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild(FileUploadFullModalComponent)
  _uploadFileModal: FileUploadFullModalComponent;
  @ViewChild(LevelCertificationProductModalComponent)
  _levelCertificationProductModal: LevelCertificationProductModalComponent;
  @ViewChild(ChangeAvatarModalComponent)
  changeAvtModal: ChangeAvatarModalComponent;

  //#endregion

  //#region Constant

  readonly FILE_TYPE = 'AttachFile';

  //#endregion

  //#region Variable

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  _notShowingEditorFields: string[] =
    PopupConfig.notShowingExtendedFieldsAgriProductManageMain;

  dataCode: string = '';
  dataId: string = '';
  showingData: AgriProductManageModel = new AgriProductManageModel();
  currentObjFields: LayerFieldsModel[] = [];
  listLevelCertification = [];
  entsData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedParentCode: string = '';
  extendedCode: string = '';

  fileInfoUploaded: FilesUploadModelV2[] = [];
  avatarUrl: string;

  //#endregion

  //#region Constructor

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _fieldsService: FieldsService,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataCode = params.code;
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.checkPageType();
    this._loadObjType('LevelCertification');
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleSubmit() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = this.getFormData();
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
    if ($event) {
      this.fileInfoUploaded = [...$event];
      this.showingData.files = [...$event];
      return;
    }
    this._loadData(this.extendedCode, this.dataId);
  }

  handleSubmitCertification($event) {
    if ($event) {
      this.showingData.certifications = [...$event];
      return;
    }
    this._loadData(this.extendedCode, this.dataId);
  }

  handleOpenLevelCertificationProductModal() {
    const code = this.showingData.productCode;
    this._levelCertificationProductModal.open(
      'Thông tin giải thưởng',
      '',
      '',
      code
    );
  }

  handleOpenUploadFileModal() {
    const code = this.showingData.productCode;
    this._uploadFileModal.open(
      'Thông tin tập tin',
      '',
      '',
      code
    );
  }

  handleOpenChangeAvtModal() {
    this.changeAvtModal.open();
  }

  handleSubmitChangeAvt($event) {
    this.avatarUrl = $event;
    this._returnData['AvatarUrl'] = { value: this.avatarUrl };
    this.changeAvtModal.close();
  }

  handleBack($event) {
    this.back();
  }

  //#endregion

  //#region Data

  private _loadObjFieldsData() {
    this._extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.currentObjFields = result.data;
            for (let field of this.currentObjFields) {
              if (field.code === 'Code') {
                // field.dataType = 'AgrialIndustrialFacility';
                field.apiURL = '{ItdApiURL}/AgrialIndustrialFacility';
                field.componentUI = 'Combobox(SingleChoice)';
              }
              if (!field.apiURL) continue;
              this._loadEntData(field.apiURL);
            }
            if (this.isCreatePage) {
              this.showingData = new AgriProductManageModel();
              this.filterNotInputFields();
            } else {
              this._loadData(this.extendedCode, this.dataId);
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

  private _loadData(layerCode: string, id: string) {
    this._extendedDataService.getDetailById(layerCode, id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          result.data.code = {
            code: result?.data?.code ?? '',
          };
          this.showingData = result.data;
          // this.fileInfoUploaded = this.showingData.files;
          this.avatarUrl = this.showingData.avatarUrl;
          this.filterNotInputFields();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this.isShowLoading = false;
        this._toastService.error(error.message);
      }
    );
  }

  private _loadObjType(objClassCode) {
    this._extendedDataService
      .getListObjTypeByCriteria(objClassCode, '', 'name', 'asc')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.listLevelCertification = result.data;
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

  private _loadEntData(apiUrl: string) {
    this._fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.entsData = result.data;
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
    this._extendedDataService.createData(this.extendedCode, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastService.success(
            this._translateService.instant('global_create_success')
          );
          this.back();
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
    this._extendedDataService.updateData(this.extendedCode, id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastService.success(
            this._translateService.instant('global_update_success')
          );
          this.back();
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

  //#region Method

  checkPageType() {
    this.isCreatePage = !this.dataId;

    let pathName = this.currentMenuRoute;
    pathName = pathName
      .replace('/create', '')
      .replace('/update', '')
      .replace('/' + this.dataId, '')
      .replace('/' + this.dataCode, '');
    this.extendedCode = pathName.substring(pathName.lastIndexOf('/') + 1);

    const pathParentName = pathName.replace('/' + this.extendedCode, '');
    this.extendedParentCode = pathParentName.substring(
      pathParentName.lastIndexOf('/') + 1
    );

    this._loadObjFieldsData();
  }

  back() {
    this._basicService.backToPreviousPage(
      `data-management/extended/${this.extendedCode}`
    );
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.currentObjFields,
      this._notShowingEditorFields,
      true
    );
  }

  getEntData(code: string) {
    let entData = new BaseEntModel();
    for (let ent of this.entsData) {
      if (ent.code === code) {
        entData = ent;
        break;
      }
    }
    return entData;
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['Code'] = data['Code']?.code ?? '';
    data['Certifications'] = this.showingData?.certifications?.map(item => {
      item.productCode = data['ProductCode'];
      item.certification = this.listLevelCertification.find(element => element?.code === item?.certification?.code)
      return item;
    });

    if (this.isCreatePage && this.fileInfoUploaded?.length > 0) {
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
    }

    data['status'] = 1;
    return data;
  }

  //#endregion
}

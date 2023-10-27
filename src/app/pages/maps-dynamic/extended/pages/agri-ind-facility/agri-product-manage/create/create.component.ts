import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { AgriProductManageModel } from '../../../../shared/models/extended-data.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { FieldsService } from '@core/services/fields/fields.service';
import { BaseEntModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadFullModalComponent } from '@app/pages/maps/extended/reused/file-upload-full-modal/file-upload-full-modal.component';
import { ChangeAvatarModalComponent } from '@app/reused/change-avatar-modal/change-avatar-modal.component';
import { LevelCertificationProductModalComponent } from '@app/pages/maps/extended/reused/level-certification-product-modal/level-certification-product-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  @ViewChild(FileUploadFullModalComponent)
  _uploadFileModal: FileUploadFullModalComponent;
  @ViewChild(ChangeAvatarModalComponent)
  changeAvtModal: ChangeAvatarModalComponent;
  @ViewChild(LevelCertificationProductModalComponent)
  _levelCertificationProductModal: LevelCertificationProductModalComponent;
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  _notShowingEditorFields: string[] =
    PopupConfig.notShowingExtendedFieldsAgriProductManage;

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

  readonly FILE_TYPE = 'AttachFile';
  avatarUrl: string;

  constructor(
    private extendedDataService: ExtendedDataService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private fieldsService: FieldsService,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataCode = params.code;
      this.dataId = params.id;
    });
  }

  ngOnInit(): void {
    this.checkPageType();
    this._loadObjType('LevelCertification');
  }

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

    this.loadObjFieldsData();
  }

  loadObjFieldsData() {
    this.extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.currentObjFields = result.data;
            for (let field of this.currentObjFields) {
              if (!field.apiURL) continue;

              this.loadEntData(field.apiURL);
            }
            if (this.isCreatePage) {
              this.showingData = new AgriProductManageModel();
              this.filterNotInputFields();
            } else {
              this.loadData(this.extendedCode, this.dataId);
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  loadData(layerCode: string, id: string) {
    this.extendedDataService.getDetailById(layerCode, id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.showingData = result.data;
          // this.fileInfoUploaded = this.showingData.files;
          this.avatarUrl = this.showingData.avatarUrl;
          this.filterNotInputFields();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.isShowLoading = false;
        this.toast.error(error.message);
      }
    );
  }

  private _loadObjType(objClassCode) {
    this.extendedDataService
      .getListObjTypeByCriteria(objClassCode, '', 'name', 'asc')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.listLevelCertification = result.data;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  back() {
    this.basicService.backToPreviousPage(
      `data-management/extended/${this.extendedParentCode}/${this.extendedCode}/${this.dataCode}`
    );
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.currentObjFields,
      this._notShowingEditorFields,
      true
    );
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region submit data
  loadEntData(apiUrl: string) {
    this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.entsData = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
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
    data['code'] = this.dataCode;
    data['certifications'] = this.showingData?.certifications?.map(item => {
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

  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = this.getFormData();
      if (this.isCreatePage) this.create(data);
      else this.update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this.toast.error(
        this.translate
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  create(data) {
    this.extendedDataService.createData(this.extendedCode, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant('global_create_success'));
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  update(id: string, data) {
    this.extendedDataService.updateData(this.extendedCode, id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant('global_update_success'));
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  //#endregion

  handleUploadFile($event) {
    if ($event) {
      this.fileInfoUploaded = [...$event];
      this.showingData.files = [...$event];
      return;
    }
    this.loadData(this.extendedCode, this.dataId);
  }

  handleOpenChangeAvtModal() {
    this.changeAvtModal.open();
  }

  handleSubmitChangeAvt($event) {
    this.avatarUrl = $event;
    this._returnData['AvatarUrl'] = { value: this.avatarUrl };
    this.changeAvtModal.close();
  }

  handleSubmitCertification($event) {
    if ($event) {
      this.showingData.certifications = [...$event];
      return;
    }
    this.loadData(this.extendedCode, this.dataId);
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

  handleOpenLevelCertificationProductModal() {
    const code = this.showingData.productCode;

    this._levelCertificationProductModal.open(
      'Thông tin giải thưởng',
      '',
      '',
      code
    );
  }

}

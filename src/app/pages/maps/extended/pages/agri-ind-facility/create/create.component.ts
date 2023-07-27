import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { AgriIndFacilityModel } from '../../../shared/models/extended-data.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { FieldsService } from '@core/services/fields/fields.service';
import { BaseEntModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { SharedDataService } from '../../../shared/services/shared-data.service';
import { Subscription } from 'rxjs';
import { LocalStorageKey } from '@app/core/constant/AnyConstant';
import { MapComponent } from '../map/map.component';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadFullModalComponent } from '../../../reused/file-upload-full-modal/file-upload-full-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  @ViewChild(MapComponent) _mapComponent: MapComponent;
  @ViewChild(FileUploadFullModalComponent)
  _uploadFileModal: FileUploadFullModalComponent;

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  isEditCoord: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  _notShowingEditorFields: string[] =
    PopupConfig.notShowingExtendedFieldsAgriIndFacility;

  dataId: string = '';
  showingData: AgriIndFacilityModel = new AgriIndFacilityModel();
  currentObjFields: LayerFieldsModel[] = [];
  entsData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = '';
  mapShape: ShapeModel = new ShapeModel();

  cachedData: AgriIndFacilityModel;
  private _subscription: Subscription;

  readonly FILE_TYPE = 'AttachFile';
  modalTitle: string = 'Tải tập tin';
  title: string = '';
  subTitle: string = '';
  fileInfoUploaded: FilesUploadModelV2[] = [];

  constructor(
    private extendedDataService: ExtendedDataService,
    private sharedDataService: SharedDataService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private fieldsService: FieldsService,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });

    this._subscription = this.sharedDataService.getData().subscribe((data) => {
      localStorage.setItem(
        LocalStorageKey.DATA_GEO_POINT_KEY,
        JSON.stringify(data)
      );
      this._subscription.unsubscribe();
    });
  }

  ngOnInit(): void {
    this.checkPageType();
  }

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = this.currentMenuRoute
        .replace('/data-management/extended/', '')
        .replace('/update/' + this.dataId, '');
    } else {
      this.isCreatePage = true;
      this.extendedCode = this.currentMenuRoute
        .replace('/data-management/extended/', '')
        .replace('/create', '');
    }
    this.loadObjFieldsData();
  }

  loadObjFieldsData() {
    this.extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjFields = result.data;
            for (let field of this.currentObjFields) {
              if (!field.apiURL) continue;

              this.loadEntData(field.apiURL);
            }

            if (this.isCreatePage) {
              this.showingData = new AgriIndFacilityModel();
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
        if (result.code == 0) {
          this.showingData = result.data;
          this.mapShape = this.showingData.shape;
          // this.fileInfoUploaded = this.showingData.files;
          this.filterNotInputFields();
          this._mapComponent.showPoint(this.mapShape);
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

  back() {
    this.basicService.backToPreviousPage(
      `data-management/extended/${this.extendedCode}`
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

  onClickGeoPoint() {
    this.isEditCoord = true;
  }

  onGetCoord(event: AgriIndFacilityModel) {
    this.showingData = event;
    this._returnData['Shape'].value = event.shape;
    this.isEditCoord = false;
  }
  //#endregion

  //#region submit data
  loadEntData(apiUrl: string) {
    this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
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

    if (
      this.mapShape &&
      this.mapShape.coordinates &&
      this.mapShape.coordinates[0] === data['Shape'].coordinates[0] &&
      this.mapShape.coordinates[1] === data['Shape'].coordinates[1]
    ) {
      delete data['Shape'];
    } else {
      data['District'] = this.showingData.district;
      data['Ward'] = this.showingData.ward;
    }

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
        if (result.code == 0) {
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
        if (result.code == 0) {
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

  handleOpenUploadFileModal() {
    const code = this.showingData.code;
    this._uploadFileModal.open(
      this.modalTitle,
      this.title,
      this.subTitle,
      code
    );
  }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ModalChangeUrlComponent } from '../reused/modal-change-url/modal-change-url.component';
import { DataOld, department } from '../share/modal/model';
import { ServiceDigitizedRecordsService } from '../share/service/service-digitized-records.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'edit-digitized-records',
  templateUrl: './edit-digitized-records.component.html',
  styleUrls: ['./edit-digitized-records.component.scss'],
})
export class EditDigitizedRecordsComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ModalChangeUrlComponent) changeUrlModal: ModalChangeUrlComponent;
  @ViewChild('departmentSelectboxId')
  _selectboxDepartment: SelectboxWSearchComponent;
  @ViewChild('fieldSelectboxId') _selectboxField: SelectboxWSearchComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _notShowingEditorFields: string[] =
    PopupConfig.notShowingEditorDigitizedRecordFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  showingData: any;
  _returnData: object = {};
  isCreatePage: boolean = false;
  listObjField: ObjectFieldModel[] = [];
  fileAttach: string;
  file: FilesUploadModelV2;
  fileUrl: string;
  dataId: string;
  fileTemp: File;
  fileUploadName: string; // name file chosed

  searchKey: string = '';

  selectboxTitle: string = 'search-widget-selectbox_title-department';

  modalTitle: string = 'digitized-records_upload_file';
  title: string = 'digitized-records_upload_file';
  subTitle: string = 'digitized-records_choice_upload_file';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _serviceDigitizedRecordsService: ServiceDigitizedRecordsService,
    private _translateService: TranslateService,
    private _layerListService: LayerListService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit() {
    // file
    this.fileTemp = null;
    this.fileUploadName = '';
    this._loadListObjField();
  }

  //#endregion

  //#region Event

  handleBack() {
    this.back();
  }

  handleSubmit() {
    let check = true;
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (this.fileUrl && (!this.fileAttach || this.fileAttach.trim() == '')) {
      check = false;
    }
    if (requirementData.isValid && check) {
      this.handleUpdate();
    } else {
      if (!check) {
        this._toastService.error(
          this._translateService
            .instant('popup-editor-error_required')
            .replace('{fields}', 'Tên file đính kèm')
        );
      }
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastService,
        this._translateService
      );
    }
  }

  handleOpenModal() {
    this.changeUrlModal.open(this.modalTitle, this.title, this.subTitle);
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleUploadFile($event) {
    const file = $event;
    if (!file) return;
    this.fileTemp = file;
    this.fileUploadName = this.fileTemp.name;
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    this._layerListService.getLayerFields('PBOldDocFile', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
          this.listObjField = this.listObjField.filter(
            (objField) => objField?.[ObjectFieldShowType.Update]
          );
          this._loadData();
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

  private _loadData() {
    this._serviceDigitizedRecordsService.getDataDetail(this.dataId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.showingData = result.data;
          this.fileAttach = this.showingData.fileName;
          this.fileUrl = this.showingData.fileURL;
          this.fileUploadName = this.fileUrl;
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

  private handleUpdate() {
    if (this.fileTemp) {
      this._serviceDigitizedRecordsService.uploadFile(this.fileTemp).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.file = result.data[0];
            this.fileUrl = this.file.downloadFileURI;
            let data = this.getFormData();
            this._update(this.dataId, data);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
    } else {
      let data = this.getFormData();
      this._update(this.dataId, data);
    }
  }

  private _update(id, data) {
    this._serviceDigitizedRecordsService.updateDataDetail(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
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

  back() {
    this._basicService.backToPreviousPage(`digitized-records`);
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.listObjField,
      this._notShowingEditorFields,
      true
    );
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['Business'] = this._returnData['Business']?.object;
    data['FileName'] = this.fileAttach;
    data['FileURL'] = this.fileUrl;
    data['FileSize'] = this.file?.fileSize?.toString() ?? null;

    return data;
  }

  //#endregion
}

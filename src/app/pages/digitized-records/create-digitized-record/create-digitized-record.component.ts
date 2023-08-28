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
import { BaseEntModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'app-create-digitized-record',
  templateUrl: './create-digitized-record.component.html',
  styleUrls: ['./create-digitized-record.component.scss'],
})
export class CreateDigitizedRecordComponent implements OnInit {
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
  isCreatePage: boolean = true;
  listObjField: ObjectFieldModel[] = [];
  fileAttach: string;
  file: FilesUploadModelV2;
  fileUrl: string;
  fileTemp: File;
  fileUploadName: string = "";  // name file chosed

  // format lớp + doanh nghiệp được chọn
  objClassCode: string = '';
  businessCode: string = '';
  baseEnt: BaseEntModel;
  
  searchKey: string = '';

  selectboxTitle: string = 'search-widget-selectbox_title-department';

  modalTitle: string = 'digitized-records_upload_file';
  title: string = 'digitized-records_upload_file';
  subTitle: string = 'digitized-records_choice_upload_file';

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _serviceDigitizedRecordsService: ServiceDigitizedRecordsService,
    private _translateService: TranslateService,
    private _layerListService: LayerListService,
    private _basicService: BasicService,
    private activatedRoute: ActivatedRoute,
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.objClassCode= data.objClassCode ? data.objClassCode : '';
      this.businessCode= data.businessCode ? data.businessCode : '';
    })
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

  //#region Data
  private loadListBaseEnt() {
    this._mainService
      .getListBaseEnt(this.objClassCode ?? '', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let listBaseEnt = result.data;

            this.baseEnt = listBaseEnt.find(
              (baseEnt) => baseEnt.code === this.businessCode
            );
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
  //#endregion
  //#region Event

  handleBack() {
    this.back();
  }

  handleSubmit() {
    let check = true;
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if(this.fileUrl && (!this.fileAttach || this.fileAttach.trim() == "")){
      check = false;
    }
    if (requirementData.isValid && check == true) {
      this.handleCreate();
    } else {
      if(check == false){
        requirementData.invalidFields.push('Tên file đính kèm');
      }
      let fields = requirementData.invalidFields.join(', ');
      this._toastService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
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
            (objField) =>
              !this._notShowingEditorFields?.includes(
                objField?.code?.toLowerCase()
              )
          );
          this.loadListBaseEnt()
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

  private handleCreate(){
    if(this.fileTemp){
      this._serviceDigitizedRecordsService.uploadFile(this.fileTemp).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.file = result.data[0];
          this.fileUrl = this.file.downloadFileURI;
          let data = this.getFormData();
          this._create(data);
        } else {
          if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
        }
      }, error => {
        this._toastService.error(error.message);
      })
    }else{
      let data = this.getFormData();
      this._create(data);
    }
    
  }

  private _create(data) {
    this._serviceDigitizedRecordsService.createOldFile(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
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

  //#endregion

  //#region Method

  back() {
    this._basicService.backToPreviousPage(`digitized-records`);
  }

  filterNotInputFields() {
    this.showingData = {
      business:this.baseEnt,
      objClass:{
        code: this.objClassCode
      }
    }
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      false,
      this.listObjField,
      this._notShowingEditorFields,
      true
    );
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['Business'] = this._returnData['Business']?.object ?? this.baseEnt ;
    data['FileName'] = this.fileAttach; //+ this.file?.name?.slice(this.file.name.lastIndexOf('.')).toLowerCase();
    data['FileURL'] = this.fileUrl;
    data['FileSize'] = this.file?.fileSize?.toString() ?? null;

    return data;
  }

  //#endregion
}

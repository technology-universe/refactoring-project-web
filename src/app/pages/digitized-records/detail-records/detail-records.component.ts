import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { Basic } from '@app/core/lib/basic';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { saveAs } from 'file-saver';
import { BaseEntModel } from '@app/shared/models/main.model';
import { ServiceDigitizedRecordsService } from '../share/service/service-digitized-records.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { Console } from 'console';
@Component({
  selector: 'app-detail-records',
  templateUrl: './detail-records.component.html',
  styleUrls: ['./detail-records.component.scss'],
})
export class DetailRecordsComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _notShowingFields: string[] =
    PopupConfig.notShowingDigitizedRecordFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  dataId: string = '';
  avatarUrl: string = '';
  showingData: any;
  listObjField: LayerFieldsModel[] = [];
  baseEntsData: BaseEntModel[] = [];
  attachFiles: FilesUploadModelV2[] = [];

  isShowLoading: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _serviceDigitizedRecordsService: ServiceDigitizedRecordsService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _layerListService: LayerListService
  ) {
    this._activatedRoute.params.subscribe((params) => {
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

  handleOpenDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }

  handleDownloadFile(item) {
    const url = item.fileURL;
    const name = item.fileName;
    if (!url || !name) {
      this._toastService.error('File không hợp lệ !');
      return;
    }

    this._downloadFile(url, name);
  }

  //#endregion

  //#region Data

  private _loadData(id: string) {
    this._serviceDigitizedRecordsService.getDataDetail(id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.showingData = result.data;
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

  private _loadListObjField() {
    this._layerListService.getLayerFields('PBOldDocFile', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
          this.listObjField = this.listObjField.filter(
            (objField) =>
              !this._notShowingFields?.includes(objField?.code?.toLowerCase())
          );
          this._loadData(this.dataId);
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

  private _downloadFile(url, name) {
    let extension = url?.slice(url.lastIndexOf('.')).toLowerCase();
    if(!name.toLowerCase().includes(extension)){
      name += extension;
    }
    this._basicService.downloadFileByUrl(url).subscribe(
      (res) => {
        const blobURL = URL.createObjectURL(res);
        saveAs(blobURL, name);
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel();
    for (let field of this.listObjField) {
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  isShowData(key: string) {
    return !this._notShowingFields.includes(key?.toLowerCase());
  }

  checkType(data) {
    return typeof data;
  }

  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(' ');
    if (date.length === 1) return date[0];
    else return date[1];
  }

  back() {
    this._basicService.backToPreviousPage(`digitized-records`);
  }

  renderDisplayValue(objField, data) {
    const item = data?.[objField.code.toLowerFirstLetter()];
    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return item?.name;
    }

    return this._basicService.renderDisplayValue(dataType, item);
  }

  //#endregion
}

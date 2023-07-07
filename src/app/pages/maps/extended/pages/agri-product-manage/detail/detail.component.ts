import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import {
  AgriProductManageModel,
  BaseEntModel,
} from '../../../shared/models/extended-data.model';
import { Basic } from '@app/core/lib/basic';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  dataCode: string = '';
  dataId: string = '';
  avatarUrl: string = '';
  showingData: AgriProductManageModel = new AgriProductManageModel();
  currentObjFields: LayerFieldsModel[] = [];
  baseEntsData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = '';
  extendedParentCode: string = '';
  attachFiles: FilesUploadModelV2[] = [];
  currentLevelCertificationObjFields: LayerFieldsModel[] = [];

  isShowLoading: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _extendedManagementService: ExtendedManagementService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataCode = params.code;
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    let pathName = this.currentMenuRoute;
    pathName = pathName
      .replace('/detail', '')
      .replace('/' + this.dataId, '')
      .replace('/' + this.dataCode, '');
    this.extendedCode = pathName.substring(pathName.lastIndexOf('/') + 1);

    const pathParentName = pathName.replace('/' + this.extendedCode, '');
    this.extendedParentCode = pathParentName.substring(
      pathParentName.lastIndexOf('/') + 1
    );

    this._loadObjFieldLevelCertificationData();
    this._loadData(this.extendedCode, this.dataId);
  }

  //#endregion

  //#region Event

  handleBack($event) {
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

  private _loadData(layerCode: string, id: string) {
    this._extendedDataService.getDetailById(layerCode, id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.showingData = result.data;
          this.attachFiles = this.showingData.files;
          this.avatarUrl = this.showingData.avatarUrl;
          this._loadObjFieldsData();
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

  private _loadObjFieldLevelCertificationData() {
    this._extendedDataService
      .getListObjFieldsByCode('LevelCertification')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.currentLevelCertificationObjFields = result.data.filter(
              (element) => !['Id'].includes(element.code)
            );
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

  private _loadObjFieldsData() {
    this._extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.currentObjFields = result.data;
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
    for (let field of this.currentObjFields) {
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  isShowData(key: string) {
    let showingData = [
      'code',
      'name',
      'productCode',
      'product',
      'yearCert',
      'levelCertification',
      'catogory',
      'locality',
      'level',
      'yearVote',
      'numVote',
      'effectiveTime',
      'note',
    ];
    if (showingData.includes(key)) return true;
    else return false;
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
    this._basicService.backToPreviousPage(
      `data-management/extended/${this.extendedCode}`
    );
  }

  renderDisplayValue(objField, data) {
    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return data?.name;
    }

    return this._basicService.renderDisplayValue(dataType, data);
  }

  //#endregion
}

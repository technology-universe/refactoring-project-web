import { Component, OnInit } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import {
  AgriProductManageModel,
  BaseEntModel,
} from '../../../../shared/models/extended-data.model';
import { Basic } from '@app/core/lib/basic';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import '../../../../../../../core/extensions/string-extension';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  dataCode: string = '';
  dataId: string = '';
  showingData: AgriProductManageModel = new AgriProductManageModel();
  currentLevelCertificationObjFields: LayerFieldsModel[] = [];
  currentObjFields: LayerFieldsModel[] = [];
  baseEntsData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = '';
  extendedParentCode: string = '';
  attachFiles: FilesUploadModelV2[] = [];

  isShowLoading: boolean = false;

  constructor(
    private extendedDataService: ExtendedDataService,
    private extendedManagementService: ExtendedManagementService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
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

    this.loadObjFieldLevelCertificationData();
    this.loadData(this.extendedCode, this.dataId);
  }

  loadData(layerCode: string, id: string) {
    this.extendedDataService.getDetailById(layerCode, id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.showingData = result.data;
          this.attachFiles = this.showingData.files;
          this.loadObjFieldsData();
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

  getBaseEntByCode(code: string) {
    this.extendedManagementService.getBaseEntByCode(code).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.baseEntsData.push(result.data);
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

  loadObjFieldsData() {
    this.extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.currentObjFields = result.data;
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

  loadObjFieldLevelCertificationData() {
    this.extendedDataService
      .getListObjFieldsByCode('LevelCertification')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.currentLevelCertificationObjFields = result.data.filter(
              (element) => !['Id'].includes(element.code)
            );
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
    this.basicService.backToPreviousPage(
      `data-management/extended/${this.extendedParentCode}/${this.extendedCode}/${this.dataCode}`
    );
  }

  renderDisplayValue(objField, data) {
    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return data?.name;
    }

    return this.basicService.renderDisplayValue(dataType, data);
  }

  handleDownloadFile(item) {
    const url = item.fileURL;
    const name = item.fileName;
    if (!url || !name) {
      this.toast.error('File không hợp lệ !');
      return;
    }

    this._downloadFile(url, name);
  }

  private _downloadFile(url, name) {
    this.basicService.downloadFileByUrl(url).subscribe(
      (res) => {
        const blobURL = URL.createObjectURL(res);
        saveAs(blobURL, name);
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
}

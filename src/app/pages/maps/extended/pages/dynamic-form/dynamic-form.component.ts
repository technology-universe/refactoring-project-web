import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { SailorManageModel } from '../../shared/models/extended-data.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { ObjClassModel, ObjectFieldModel, ObjFieldDynModel } from '@app/shared/models/main.model';
import { tap } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ImportResultModalComponent } from '@app/reused/import-result-modal/import-result-modal.component';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import * as XLSX from 'xlsx';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'app-dynamic-form',
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.scss'],
})
export class DynamicFormComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  @ViewChild(FileUploadModalComponent)
  _uploadFileModal: FileUploadModalComponent;
  @ViewChild(ImportResultModalComponent)
  private _importResultModalComponent: ImportResultModalComponent;

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';
  readonly ROUTE_DYNAMIC_FORM = this.ROUTE_EXTEND_ROOT + '/dynamic-form';

  //#endregion

  //#region Variable

  dynamicParentObjClassCode: string;
  dynamicParentObjCode: string;
  dynamicObjClassCode: string;
  dynamicObjClass: LayerListModel = new LayerListModel();
  dynamicObjFields: ObjectFieldModel[] = [];
  showingData: SailorManageModel[] = [];
  totalData: number = 0;
  linkData: ObjClassModel[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  fileTypeCode: string = 'DynamicImport';
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];
  excelFileData: any;

  title: string;
  subTitle: string;
  modalType: string;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _userPermService: UserPermissionService,
    private _dynamicService: DynamicService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
    this._activatedRoute.params.subscribe((params) => {
      this.dynamicParentObjClassCode = params.parentCode;
      this.dynamicParentObjCode = params.parentObjCode;
      this.dynamicObjClassCode = params.code;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const apis = [
      this._loadObjClass(),
      this._loadObjFields(),
      this._loadData(),
      this._loadLinkData(),
    ].filter(Boolean);
    combineLatest(apis).subscribe(
      (rs) => {
        for (const item of this.showingData) {
          this._basicService.convertViewDataToEditData(
            item,
            this.dynamicObjFields
          );
        }
        this.changeUrl();
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this.loadData();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData();
  }

  handleGoToCreatePage() {
    this._routerService.navigate(
      [
        this.ROUTE_DYNAMIC_FORM,
        this.dynamicParentObjClassCode,
        this.dynamicParentObjCode,
        this.dynamicObjClassCode,
        'create',
      ].filter((item) => item !== undefined && item !== null),
      { queryParams: {} }
    );
  }

  handleGoToDetailPage(id: string) {
    this._routerService.navigate(
      [
        this.ROUTE_DYNAMIC_FORM,
        this.dynamicParentObjClassCode,
        this.dynamicParentObjCode,
        this.dynamicObjClassCode,
        'detail',
        id,
      ].filter((item) => item !== undefined && item !== null),
      { queryParams: {} }
    );
  }

  handleGoToEditPage(id: string) {
    this._routerService.navigate(
      [
        this.ROUTE_DYNAMIC_FORM,
        this.dynamicParentObjClassCode,
        this.dynamicParentObjCode,
        this.dynamicObjClassCode,
        'update',
        id,
      ].filter((item) => item !== undefined && item !== null),
      { queryParams: {} }
    );
  }

  handleGoToLinkPage(objClass, object) {
    const objClassCode = objClass.code;
    const objCode = object.Code;
    this._routerService.navigate(
      [
        this.ROUTE_DYNAMIC_FORM,
        this.dynamicObjClassCode,
        objCode,
        objClassCode,
      ].filter((item) => item !== undefined && item !== null),
      { queryParams: {} }
    );
  }

  handleOpenDeleteModal(id: string) {
    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(id);
  }

  handleSubmitDelete($event) {
    const id = $event;
    if (!id) return;
    this._submitDelete(id);
  }

  handleBack($event) {
    this.back();
  }

  handleExportExcel($event) {
    this._exportExcel(this.dynamicObjClassCode, this.searchKey);
  }

  handleExportExcelTemplate($event) {
    this._exportExcelTemplate(this.dynamicObjClassCode);
  }

  handleOpenImportExcelModal($event) {
    const modalTitle = 'Tải tập tin';
    const title = '';
    const subTitle = '';
    this._uploadFileModal.open(modalTitle, title, subTitle);
  }

  handleSubmitUploadFile($event) {
    this.fileUpload = [...$event?.fileUpload];
    this.fileUploaded = [...$event?.fileUploaded];

    if (!this.fileUpload || !this.fileUploaded) return;

    const formData = new FormData();
    for (const file of this.fileUpload) {
      formData.append('file', file);
    }
    this.readChooseFile();
    this._importExcelTemplate(this.dynamicObjClassCode, formData);
  }

  //#endregion

  //#region Data

  private _loadObjClass() {
    return this._dynamicByAreaService
      .getListObjectClass(
        'seqNum',
        'asc',
        this.dynamicParentObjClassCode ?? this.dynamicObjClassCode,
        '',
        '',
        ModelType.Static
      )
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.dynamicObjClass = result.data[0];
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadObjFields() {
    return this._dynamicService
      .getListViewObjectField('seqNum', 'asc', this.dynamicObjClassCode, 'true')
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.dynamicObjFields = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadData() {
    const queryParams = this.dynamicParentObjClassCode
      ? {
          [this.dynamicParentObjClassCode + 'Code']: this.dynamicParentObjCode,
        }
      : {};

    return this._dynamicService
      .getListPagingObject(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.dynamicObjClassCode ?? this.dynamicParentObjClassCode,
        '',
        '',
        this.searchKey,
        queryParams
      )
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.showingData = data.content;
            this.totalData = data.totalElements;
          }
        })
      );
  }

  private _loadLinkData() {
    if (!(!this.dynamicParentObjClassCode && this.dynamicObjClassCode)) return;

    this.linkData = [];
    return this._dynamicService
      .getListObjectClassByParentCode(
        'name',
        'asc',
        TableStatus.CreatedAndUpdated,
        this.dynamicObjClassCode ?? this.dynamicParentObjClassCode
      )
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.linkData = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _submitDelete(id: string) {
    this._dynamicService
      .deleteObject(id, this.dynamicObjClassCode, '', '')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
            this._deleteModal.close();
            this.loadData();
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

  private _exportExcel(objClassCode: string, searchKey: string) {
    const queryParams = this.dynamicObjClassCode
      ? {
          [this.dynamicParentObjClassCode + 'Code']: this.dynamicParentObjCode,
        }
      : {};

    this._dynamicService
      .exportExcelByObjClassCode(objClassCode, searchKey, queryParams)
      .subscribe(
        (rs) => {
          Basic.exportExcel(rs, objClassCode);
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _exportExcelTemplate(objClassCode: string) {
    this._dynamicService
      .exportExcelTemplateByObjClassCode(objClassCode)
      .subscribe(
        (rs) => {
          Basic.exportExcelTemplate(rs, objClassCode);
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _importExcelTemplate(objClassCode: string, formData: FormData) {
    this._dynamicService
      .importExcelByObjClassCode(objClassCode, formData)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0 || result.code === 6) {
            this._importResultModalComponent.openExceptColumns(
              this.excelFileData,
              result.data,
              [],
              2
            );
            this.loadData();
            return;
          }
          this._toastrService.error(result.message);
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this._loadData();
          this.fileUpload = [];
          this.fileUploaded = [];
        }
      );
  }

  //#endregion

  //#region Method

  loadData() {
    this._loadData().subscribe(
      (rs) => {
        for (const item of this.showingData) {
          this._basicService.convertViewDataToEditData(
            item,
            this.dynamicObjFields
          );
        }
        this.changeUrl();
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  back() {
    this._routerService.navigate(
      [
        !this.dynamicParentObjClassCode
          ? this.ROUTE_EXTEND_ROOT
          : this.ROUTE_DYNAMIC_FORM,
        this.dynamicParentObjClassCode,
      ].filter((item) => item !== undefined && item !== null),
      {
        queryParams: {},
      }
    );
  }

  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(' ');
    if (date.length == 1) return date[0];
    else return date[1];
  }

  checkArray(header: any, data: any) {
    let obj = data[Basic.lowercaseFirstLetter(header.code)];
    if (Array.isArray(obj)) {
      return true;
    }
    return false;
  }

  renderValueByHeader(header: any, data: any) {
    let obj = data[Basic.lowercaseFirstLetter(header.code)]
      ? data[Basic.lowercaseFirstLetter(header.code)]
      : '';
    if (Array.isArray(obj)) {
      if (obj.length > 0) {
        let returnVal = '';
        for (let data of obj) {
          if (returnVal == '') returnVal = returnVal.concat(data.name);
          else returnVal = returnVal.concat('<br>' + data.name);
        }
        return returnVal;
      }
    }
    if (obj instanceof Object) {
      return obj.name;
    }
    if (
      obj &&
      header.dataType &&
      header.dataType.toLowerCase().includes('date')
    ) {
      return Basic.formatDateTime(obj);
    }
    return obj;
  }

  readChooseFile() {
    const file = this.fileUpload?.[0];
    if (!file) return;

    //read excel  with file reader & xlsx
    const reader: FileReader = new FileReader();
    reader.readAsBinaryString(file);
    reader.onload = (e: any) => {
      const binarystr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      this.excelFileData = data;
      // this.excelFileData.shift();
    };
  }

  //#endregion
}

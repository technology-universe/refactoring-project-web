import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@app/core/services/main/main.service';
import { ObjectFieldModel, ObjFieldV2Model } from '@app/shared/models/main.model';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { Subscription, combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { Basic } from '@app/core/lib/basic';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ExportResultModalComponent } from '@app/pages/category/reused/export-result-modal/export-result-modal.component';
import * as XLSX from 'xlsx';
import { ObjFieldModel } from '@app/pages/maps/extended/shared/models/extended-data.model';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(FileUploadModalComponent)
  _uploadFileModal: FileUploadModalComponent;
  @ViewChild(ExportResultModalComponent)
  private _exportResultModalComponent: ExportResultModalComponent;

  //#endregion

  //#region Constant

  // private readonly _CURRENT_MENU = 'category-dynamic/shared/dyn';
  private readonly _CURRENT_MENU = 'category/shared/dyn';

  //#endregion

  //#region Variable

  private _notShowingFields: string[] = PopupConfig.notShowingFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //pagination
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  sortBy: string = 'name';
  sortOrder: string = 'asc';

  title: string;
  subTitle: string;
  modalType: string;

  funcModuleCode: string = FuncModuleCode.FMCCA;
  objClassCode: string = '';
  objClassSubCode: string = '';

  listObjField: ObjectFieldModel[] = [];
  listData = [];
  totalRecords = 0;

  fileTypeCode: string = 'DynamicImport';
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];
  excelFileData: any;

  subscription: Subscription;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _translateService: TranslateService,
    private _mainService: MainService,
    private _dynamicService: DynamicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const params$ = this._activatedRoute.params.pipe(
      tap((params) => {
        this.objClassCode = params.code;
      })
    );
    const queryParams$ = this._activatedRoute.queryParams.pipe(
      tap((data) => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : '';
        this.sortOrder = data.sort ? data.sort : 'asc';
        this.sortBy = data.sortBy ? data.sortBy : 'name';
      })
    );
    const listParams$ = [params$, queryParams$].filter(Boolean);
    this.subscription = combineLatest(listParams$).subscribe(
      (rs) => {
        this._loadListObjField();
        this._loadData();
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = decodeURIComponent($event.search_string);
    this._loadData();
  }

  handleChangePage(e) {
    this.page = e as number;
    this._loadData();
  }

  handleGoToCreatePage($event) {
    this._routerService.navigate(
      [`${this._CURRENT_MENU}/${this.objClassCode}/create`],
      {
        queryParams: {},
      }
    );
  }

  handleGoToDetailPage($event) {
    const id = $event?.Id;
    if (!id) return;

    this._routerService.navigate(
      [`${this._CURRENT_MENU}/${this.objClassCode}/detail`, id],
      {
        queryParams: {},
      }
    );
  }

  handleGoToEditPage($event) {
    const id = $event?.Id;
    if (!id) return;

    this._routerService.navigate(
      [`${this._CURRENT_MENU}/${this.objClassCode}/update`, id],
      {
        queryParams: {},
      }
    );
  }

  handleOpenDeleteModal($event) {
    const id = $event?.Id;
    if (!id) return;

    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    this.deleteModal.open(id);
  }

  handleSubmitDelete($event) {
    const id = $event as string;
    if (!id) return;
    this._delete(id);
  }

  handleExportExcel($event) {
    this._exportExcel(this.objClassCode, this.searchKey);
  }

  handleExportExcelTemplate($event) {
    this._exportExcelTemplate(this.objClassCode);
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
    this._importExcelTemplate(this.objClassCode, formData);
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    if (!this.objClassCode) return;

    this._dynamicService
      .getListViewObjectField('seqNum', 'asc', this.objClassCode, 'true')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjField = result.data;
            this.listObjField = this.listObjField.filter(
              (objField) =>
                !this._notShowingFields?.includes(objField?.code?.toLowerCase())
            );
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

  private _loadData() {
    if (!this.funcModuleCode || !this.objClassCode) return;
    this.listData = [];
    this.totalRecords = 0;

    this._dynamicService
      .getListPagingObject(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.objClassCode,
        this.objClassSubCode,
        this.funcModuleCode,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            if (data.content) {
              this.listData = data.content;
            }
            this.totalRecords = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this._changeUrl();
        }
      );
  }

  private _delete(id) {
    this._dynamicService
      .deleteObject(
        id,
        this.objClassCode,
        this.objClassSubCode,
        this.funcModuleCode
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
            this.deleteModal.close();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this._loadData();
        }
      );
  }

  private _exportExcel(objClassCode: string, searchKey: string) {
    this._dynamicService.exportExcelByObjClassCode(objClassCode, searchKey).subscribe(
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
            this._exportResultModalComponent.openAllColumn(
              this.excelFileData,
              result.data
            );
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

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  private _changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sortOrder: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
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

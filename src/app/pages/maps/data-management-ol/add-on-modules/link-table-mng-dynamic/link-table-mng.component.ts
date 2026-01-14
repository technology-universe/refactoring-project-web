import {
  Component,
  OnInit,
  Input,
  ViewChild,
  Output,
  EventEmitter,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { AuthService } from '@core/services/auth/auth.service';
import { CreateComponent } from './create/create.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { DetailModalComponent } from './tools/detail-modal/detail-modal.component';
import { DecimalPipe } from '@angular/common';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { Basic } from '@app/core/lib/basic';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ExportResultModalComponent } from '../../shared/components/export-result-modal/export-result-modal.component';
import * as XLSX from 'xlsx';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'link-table-mng-dynamic',
  templateUrl: './link-table-mng.component.html',
  styleUrls: ['./link-table-mng.component.scss'],
  providers: [DecimalPipe],
})
export class LinkTableMngDynamicComponent implements OnInit {
  //#region Input, Output

  @ViewChild('linkTableMngModal') modal: any;
  @ViewChild(CreateComponent) _createModal: CreateComponent;
  @ViewChild(DetailModalComponent) _detailModal: DetailModalComponent;
  @ViewChild(ConfirmModalComponent) _confirmDeleteModal: ConfirmModalComponent;
  @ViewChild(FileUploadModalComponent)
  _uploadFileModal: FileUploadModalComponent;
  @ViewChild(ExportResultModalComponent)
  private _exportResultModalComponent: ExportResultModalComponent;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Output() onActionLinkTable = new EventEmitter<object>();

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDL;

  readonly _permissionViewType: PermissionType = PermissionType.view;
  readonly _permissionCreateType: PermissionType = PermissionType.create;
  readonly _permissionUpdateType: PermissionType = PermissionType.update;
  readonly _permissionDeleteType: PermissionType = PermissionType.delete;

  //#endregion

  //#region Variable

  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';
  modalType: string = 'delete';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;

  parentData: any;
  parentFieldIdName: any;
  parentFieldCodeName: any;
  parentId: any;
  parentCode: any;

  childLayer: LayerListModel = new LayerListModel();
  childFields: any[] = [];

  parentLayer: LayerListModel = new LayerListModel();
  showingData: any[] = [];
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';

  fileTypeCode: string = 'DynamicImport';
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];
  excelFileData: any;

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _userPermService: UserPermissionService,
    private _dynamicByAreaService: DynamicByAreaService,
    private _dynamicService: DynamicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData();
  }

  handleOpenCreateModal() {
    const parent = {
      parentData: this.parentData,
      parentLayer: this.parentLayer,
    };
    this._createModal.open(this.childLayer, 'create', null, parent);
  }

  handleOpenUpdateModal($event) {
    const data = $event;
    if (!data) return;
    const parent = {
      parentData: this.parentData,
      parentLayer: this.parentLayer,
    };
    this._createModal.open(this.childLayer, 'update', data, parent);
  }

  handleOpenDeleteModal($event) {
    const data = $event;
    if (!data) return;
    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    let datadel = {
      id: data.id ?? data.Id,
      type: 'delete',
    };
    this._confirmDeleteModal.open(datadel);
  }

  handleActionSuccess() {
    this._loadData();
    this.onActionLinkTable.emit();
  }

  handleSubmitDelete($event) {
    this._delete($event.id);
  }

  handleOpenImportExcelModal($event) {
    const modalTitle = 'Tải tập tin';
    const title = '';
    const subTitle = '';
    this._uploadFileModal.open(modalTitle, title, subTitle);
  }

  handleOpenDetailModal($event) {
    const data = $event;
    this._detailModal.open(this.childLayer, data);
  }

  handleExportExcel($event) {
    this._exportExcel(this.childLayer.code);
  }

  handleExportExcelTemplate($event) {
    this._exportExcelTemplate(this.childLayer.code);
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
    this._importExcelTemplate(this.childLayer.code, formData);
  }

  //#endregion

  //#region Data

  private _getLayerFields(layerCode, layerSubCode, modelType: ModelType) {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = layerCode ?? '';
    const objClassSubCode = layerSubCode ?? '';
    const enable = 'true';

    this._dynamicByAreaService
      .getListViewObjectField(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        enable,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.childFields = result.data.filter(
              (field) => field?.[ObjectFieldShowType.List]
            );
            // this.customChildField();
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
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = this.childLayer?.code ?? '';
    const objClassSubCode = '';
    const parentParameter = {
      [this.parentFieldIdName]: this.parentId,
      [this.parentFieldCodeName]: this.parentCode,
    };

    this._dynamicByAreaService
      .getListObject(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        this.searchKey,
        parentParameter
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.showingData = result.data;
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

  private _delete(id: string) {
    const objClassCode = this.childLayer.code ?? '';
    const objClassSubCode = this.parentLayer.subCode ?? '';
    const modelType = this.childLayer.type;

    this._dynamicByAreaService
      .deleteObject(
        id,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
            this._loadData();
            this.onActionLinkTable.emit();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this._confirmDeleteModal.close();
        }
      );
  }

  private _exportExcel(objClassCode: string) {
    const parentParameter = {
      [this.parentFieldIdName]: this.parentId,
      [this.parentFieldCodeName]: this.parentCode,
    };

    this._dynamicService
      .exportExcelByObjClassCode(objClassCode, this.searchKey, parentParameter)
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
    const parentParameter = {
      funcModuleCodes: FuncModuleCode.FMITDL,
      [this.parentFieldIdName]: this.parentId,
      [this.parentFieldCodeName]: this.parentCode,
    };

    this._dynamicService
      .exportExcelTemplateByObjClassCode(objClassCode, parentParameter)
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
            this._exportResultModalComponent.open(
              this.excelFileData,
              result.data,
              2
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

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  open(data: LayerListModel, parentData: any, parentLayer: LayerListModel) {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );

    this.childLayer = data;
    this.childFields = [];
    this.showingData = [];
    this.searchKey = '';
    this.page = 1;
    this.parentData = parentData;
    this.parentFieldIdName = parentLayer.code + 'Id';
    this.parentFieldCodeName = parentLayer.code + 'Code';
    // this.parentFieldIdName = data?.parentObjClassCode + 'Id';
    // this.parentFieldCodeName = data?.parentObjClassCode + 'Code';
    this.parentId = parentData?.id;
    this.parentCode = parentData?.code;
    this.parentLayer = parentLayer;
    this._getLayerFields(
      this.childLayer.code,
      this.childLayer.subCode,
      this.childLayer.type
    );
    this._loadData();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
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

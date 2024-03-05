import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { CreateComponent } from '../../../reused/form-report-dynamic/table-type-section/create/create.component';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'app-table-type-section',
  templateUrl: './table-type-section.component.html',
  styleUrls: ['./table-type-section.component.scss'],
})
export class TableTypeSectionComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(CreateComponent) createModal: CreateComponent;

  @Input() isView: boolean = true;
  @Input() disabled: boolean = true;
  @Input() reportForm;
  @Input() reportTemplate;
  @Input() set objClass(value: ObjClassModel) {
    this._objClass = value;
    if (value?.code) this._loadObjFields(value?.code);
  }
  get objClass() {
    return this._objClass;
  }

  @Output() onCreate = new EventEmitter();
  @Output() onUpdate = new EventEmitter();
  @Output() onDelete = new EventEmitter();

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = '';

  //#endregion

  //#region Variable

  private _objClass: ObjClassModel;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  _notShowingEditorFields: string[] = [
    'code',
    'businesscode',
    'reporttype',
    'periodcode',
    'reporttemplatecode',
    'objclassitdcode',
    'reportformtypecode',
  ];

  searchKey: string = '';
  title: string;
  subTitle: string;
  objFields: ObjectFieldModel[];

  showingData;
  totalData = 0;
  page = 1;
  pageSize = 10;
  _returnData: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _routerService: Router,
    private _dynamicService: DynamicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const objClassCode = this.objClass?.code;
    if (objClassCode) this._loadObjFields(objClassCode);
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.searchKey = $event;
    this._loadData();
  }

  handleOpenCreateModal() {
    this.createModal.open(this.objFields, null, null);
  }

  handleOpenEditModal($event) {
    this.createModal.open(this.objFields, $event.Id, $event);
  }

  handleGoToDesignPage($event) {
    const code = $event.code;
    const id = $event.id;
    const permissionGroupId = $event?.permissionGroup?.id;
    if (!code || !permissionGroupId) return;

    this._routerService.navigate(['dashboard/design', code], {
      queryParams: { dbId: id, pgId: permissionGroupId },
    });
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData();
  }

  handleOpenDeleteModal($event) {
    const deletingData = $event;
    this.title = 'extended-management-delete-title';
    this.subTitle = 'extended-management-delete-confirm';
    this.deleteModal.open(deletingData);
  }

  handleSubmitDelete($event) {
    const deletedData = $event;
    this.deleteModal.close();
    this.onDelete.emit(deletedData);
  }

  handleCreateSuccess($event) {
    const createdData = $event;
    createdData.BusinessCode = this.reportForm?.businessCode;
    createdData.ObjclassITDCode = this.reportForm?.objClassITD?.code;
    createdData.ReportTemplateCode = this.reportTemplate?.code;
    createdData.ReportFormTypeCode = this.reportTemplate?.reportFormType?.code;
    this.onCreate.emit(createdData);
  }

  handleUpdateSuccess($event) {
    const updatedData = $event;
    updatedData.BusinessCode = this.reportForm?.businessCode;
    updatedData.ObjclassITDCode = this.reportForm?.objClassITD?.code;
    updatedData.ReportTemplateCode = this.reportTemplate?.code;
    updatedData.ReportFormTypeCode = this.reportTemplate?.reportFormType?.code;
    this.onUpdate.emit(updatedData);
  }

  //#endregion

  //#region Data

  private _loadObjFields(objClassCode) {
    this._layerListService.getLayerFields(objClassCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data as ObjectFieldModel[];
          this._loadData();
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
    this.showingData = [];
    this.totalData = 0;
    if (!this.objClass?.code) return;

    this._dynamicService
      .getListPagingObject(
        this.page,
        this.pageSize,
        'createdAt',
        'asc',
        this.objClass?.code,
        '',
        this._FUNC_MODULE_CODE,
        this.searchKey,
        { businessCode: this.reportForm?.businessCode }
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            if (data.content) {
              this.showingData = data.content;
              this.totalData = data.totalElements;
            }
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

  //#endregion

  //#region Method

  getShowColumns() {
    return this.objFields?.filter(
      (objField) =>
        !this._notShowingEditorFields.includes(objField.code?.toLowerCase())
    );
  }

  refreshData() {
    this._loadData();
  }

  //#endregion
}

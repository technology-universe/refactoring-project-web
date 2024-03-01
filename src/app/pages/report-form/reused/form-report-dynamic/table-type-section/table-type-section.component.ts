import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { CreateComponent } from '../../../reused/form-report-dynamic/table-type-section/create/create.component';
import { Basic } from '@app/core/lib/basic';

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
  @Input() businessCode: string = '';
  @Input() reportFormTemplateId: string = '';
  @Input() reportFormTemplateCode: string = '';
  @Input() set objClass(value: ObjClassModel) {
    this._objClass = value;
    if (value?.code) this._loadObjFields(value?.code);
  }
  get objClass() {
    return this._objClass;
  }

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _objClass: ObjClassModel;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  _notShowingEditorFields: string[] = [
    'code',
    'name',
    'businesscode',
    'reporttype',
    'periodcode',
  ];

  searchKey: string;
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
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _reportFormService: ReportFormService,
    private _routerService: Router
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const objClassCode = this.objClass?.code;
    if (objClassCode) this._loadObjFields(objClassCode);
  }

  //#endregion

  //#region Event

  handleSearch($event) {}

  handleGoToCreatePage() {
    this.createModal.open(this.objFields, null, null);
  }

  handleGoToEditPage($event) {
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
    // this._delete($event.id);
    this._returnData = this._returnData.filter(
      (currentData) => currentData.Id !== deletedData.Id
    );
    this.showingData = this._returnData;
  }

  handleCreateSuccess($event) {
    const createdData = $event;
    const id = Basic.uuidGenerator();
    createdData.Id = id;
    createdData.Code = this.reportFormTemplateCode;
    createdData.BusinessCode = this.businessCode;
    this._returnData.push(createdData);
    this.showingData = this._returnData;
  }

  handleUpdateSuccess($event) {
    const updatedData = $event;
    const index = this._returnData.findIndex(
      (currentData) => currentData.Id === updatedData.Id
    );
    if (index > -1) {
      this._returnData[index] = updatedData;
    }
  }

  //#endregion

  //#region Data

  private _loadObjFields(objClassCode) {
    this._layerListService.getLayerFields(objClassCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data as ObjectFieldModel[];
          this._loadReportForm(objClassCode, this.businessCode);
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

  private _loadReportForm(objClassCode, businessCode) {
    this._reportFormService
      .getReportFormData(objClassCode, businessCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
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

  private _delete(id) {}

  //#endregion

  //#region Method

  getShowColumns() {
    return this.objFields?.filter(
      (objField) =>
        !this._notShowingEditorFields.includes(objField.code?.toLowerCase())
    );
  }

  getData() {
    return {
      objClass: this.objClass,
      data: this._returnData,
    };
  }

  //#endregion
}

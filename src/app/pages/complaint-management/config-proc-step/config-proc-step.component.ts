import { Component, OnInit, SimpleChange, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import {
  ProcStepModel,
  ActionProcStepModel,
  ProcStepLinkModel,
} from '@app/pages/major-handling/shared/models/bp.model';
import { CreateProcStepComponent } from './create-proc-step/create-proc-step.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'config-proc-step',
  templateUrl: './config-proc-step.component.html',
  styleUrls: ['./config-proc-step.component.scss'],
})
export class ConfigProcStepComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateProcStepComponent)
  _createModal: CreateProcStepComponent;
  @ViewChild(ConfirmModalComponent)
  _confirmDeleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  complainPBProcStepLinkObjFields: any[] = [];
  complainPBProcStepObjFields: any[] = [];

  showingProcStepLinks: ProcStepLinkModel[] = [];
  showingProcSteps: ProcStepModel[] = [];
  numOfPageProcStepLink: number = 0;
  numOfPageProcStep: number = 0;

  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'asc';
  sortBy: string = 'seqNum';

  title: string = 'complaint_management-config_proc_step-delete-title';
  subTitle: string = 'complaint_management-config_proc_step-delete-content';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _complaintService: ComplaintService,
    private _layerListService: LayerListService,
    private _basicService: BasicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getComplainPBProcStepLinkObjField();
    this._getComplainPBProcStepObjField();
  }

  ngOnChanges(changes: SimpleChange) {
    this.checkAndLoadData();
  }

  //#endregion

  //#region Event

  handleChangeTab($event) {
    this.page = 1;
    this.searchKey = '';
  }

  handleSearchComplainPBProcStepLink($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getListPagingComplainPBProcStepLink();
  }

  handleChangePageComplainPBProcStepLink($event) {
    this.page = $event as number;
    this._getListPagingComplainPBProcStepLink();
  }

  handleSearchComplainPBProcStep($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getListPagingComplainPBProcStep();
  }

  handleChangePageComplainPBProcStep($event) {
    this.page = $event as number;
    this._getListPagingComplainPBProcStep();
  }

  handleOpenUpdateModal($event, data: ProcStepModel) {
    const modalData = {
      action: 'update',
      data: data,
    };
    this._createModal.open(modalData);
  }

  handleOpenDeleteModal($event, data: ProcStepModel) {
    // this._confirmDeleteModal.open(data.id);
  }

  handleOpenConfigComplainantModal($event, data: ProcStepModel) {
    this._confirmDeleteModal.open(data.id);
  }

  handleSubmitDelete($event) {
    const id = $event.id;
    if (!id) return;
    // this._deleteComplainPBProcStepLink(id);
  }

  handleSubmitActionProcStep($event) {
    let form = $event.data;
    let id = $event.id;
    let action = $event.action;
    let actionData = {
      name: form.name,
      handlingTime: !isNaN(parseFloat(form.handlingTime))
        ? parseFloat(form.handlingTime)
        : null,
      upcExpWarningTime: !isNaN(parseFloat(form.upcExpWarningTime))
        ? parseFloat(form.upcExpWarningTime)
        : null,
    };

    // if (action === 'create') this._createComplainPBProcStepLink(actionData);
    if (action === 'update') this._updateComplainPBProcStep(id, actionData);
  }

  //#endregion

  //#region Data

  private _getComplainPBProcStepLinkObjField() {
    this._layerListService
      .getLayerFields('ComplainPBProcStepLink', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.complainPBProcStepLinkObjFields = result.data;
            this._getListPagingComplainPBProcStepLink();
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

  private _getComplainPBProcStepObjField() {
    this._layerListService.getLayerFields('ComplainPBProcStep', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.complainPBProcStepObjFields = result.data;
          this._getListPagingComplainPBProcStep();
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

  private _getListPagingComplainPBProcStepLink() {
    this._complaintService
      .getListPagingComplainPBProcStepLink(
        this.page,
        this.pageSize,
        this.sort,
        this.sortBy,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            if (data.content) {
              this.showingProcStepLinks = data.content as ProcStepLinkModel[];
              this.numOfPageProcStepLink = data.totalElements;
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

  private _getListPagingComplainPBProcStep() {
    this._complaintService
      .getListPagingComplainPBProcStep(
        this.page,
        this.pageSize,
        this.sort,
        this.sortBy,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            if (data.content) {
              this.showingProcSteps = data.content as ProcStepModel[];
              this.numOfPageProcStep = data.totalElements;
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

  private _updateComplainPBProcStep(id: string, data) {
    this._complaintService.updateComplainPBProcStep(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._createModal.close();
          this._toastrService.success(
            this._translateService.instant(
              'busi-proc-config-procstep_update-success'
            )
          );
          this._getListPagingComplainPBProcStep();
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

  checkAndLoadData() {
    this.page = 1;
    this.searchKey = '';
    // if (this.admstrProced.id && this.admstrProcedSector.id)
    this._getListPagingComplainPBProcStepLink();
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  filterObjFields(objFields) {
    return Basic.filterObjFields(objFields, ObjectFieldShowType.List);
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}

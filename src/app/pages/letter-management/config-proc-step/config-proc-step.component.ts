import { Component, OnInit, SimpleChange, ViewChild } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { CreateProcStepComponent } from '@app/pages/letter-management/config-proc-step/create-proc-step/create-proc-step.component';
import { ProcStepLinkModel, ProcStepModel} from '@app/pages/major-handling/shared/models/bp.model';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-config-proc-step',
  templateUrl: './config-proc-step.component.html',
  styleUrls: ['./config-proc-step.component.scss']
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

    PBLetterProcStepLinkObjFields: any[] = [];
    PBLetterProcStepObjFields: any[] = [];

    showingProcStepLinks: ProcStepLinkModel[] = [];
    showingProcSteps: ProcStepModel[] = [];
    numOfPageProcStepLink: number = 0;
    numOfPageProcStep: number = 0;

    page: number = 1;
    pageSize: number = 10;
    searchKey: string = '';
    sort: string = 'asc';
    sortBy: string = 'seqNum';

    title: string = 'letter_management-config_proc_step-delete-title';
    subTitle: string = 'letter_management-config_proc_step-delete-content';
    modalType: string = 'delete';

    //#endregion

    //#region Constructor

    constructor(
      private _authService: AuthService,
      private _toastrService: ToastrService,
      private _translateService: TranslateService,
      private _letterService: LetterService,
      private _layerListService: LayerListService,
      private _basicService: BasicService
    ) {}

    //#endregion

    //#region Lifecycle Hook

  ngOnInit(): void {
    this._getPBLetterProcStepLinkObjField();
    this._getPBLetterProcStepObjField();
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

  handleSearchPBLetterProcStepLink($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getListPagingPBLetterProcStepLink();
  }

  handleChangePagePBLetterProcStepLink($event) {
    this.page = $event as number;
    this._getListPagingPBLetterProcStepLink();
  }

  handleSearchPBLetterProcStep($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getListPagingPBLetterProcStep();
  }

  handleChangePagePBLetterProcStep($event) {
    this.page = $event as number;
    this._getListPagingPBLetterProcStep();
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

  handleOpenConfigLetterApplicantModal($event, data: ProcStepModel) {
    this._confirmDeleteModal.open(data.id);
  }

  handleSubmitDelete($event) {
    const id = $event.id;
    if (!id) return;
    // this._deletePBLetterProcStepLink(id);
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

    // if (action === 'create') this._createPBLetterProcStepLink(actionData);
    if (action === 'update') this._updatePBLetterProcStep(id, actionData);
  }

  //#endregion

  //#region Data

  private _getPBLetterProcStepLinkObjField() {
    this._layerListService
      .getLayerFields('PBLetterProcStepLink', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.PBLetterProcStepLinkObjFields = result.data;
            this._getListPagingPBLetterProcStepLink();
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

  private _getPBLetterProcStepObjField() {
    this._layerListService.getLayerFields('PBLetterProcStep', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.PBLetterProcStepObjFields = result.data;
          this._getListPagingPBLetterProcStep();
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

  private _getListPagingPBLetterProcStepLink() {
    this._letterService
      .getListPagingPBLetterProcStepLink(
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

  private _getListPagingPBLetterProcStep() {
    this._letterService
      .getListPagingPBLetterProcStep(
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

  private _updatePBLetterProcStep(id: string, data) {
    this._letterService.updatePBLetterProcStep(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._createModal.close();
          this._toastrService.success(
            this._translateService.instant(
              'busi-proc-config-procstep_update-success'
            )
          );
          this._getListPagingPBLetterProcStep();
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
    this._getListPagingPBLetterProcStepLink();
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
      const desiredFields = ['BaseStep', 'Name', 'HandlingTime', 'UpcExpWarningTime'];
      return Basic.filterObjFields(objFields, desiredFields);
    }
    filterObjFieldsLink(objFields) {
        const desiredFields = ['Source', 'Target', 'Name'];
        return Basic.filterObjFields(objFields, desiredFields);
      }

    //#endregion
  }

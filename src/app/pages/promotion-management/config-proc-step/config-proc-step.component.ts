
import { Component, OnInit, SimpleChange, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import {
  ProcStepModel,
  ProcStepLinkModel,
} from '@app/pages/promotion-management/shared/models/bp.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { CreateComponent } from './create/create.component';
import { DenounceService } from '@app/core/services/denounce/denounce.service';

@Component({
  selector: 'app-config-proc-step',
  templateUrl: './config-proc-step.component.html',
  styleUrls: ['./config-proc-step.component.scss']
})
export class ConfigProcStepComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateComponent)
  _createModal: CreateComponent;
  @ViewChild(ConfirmModalComponent)
  _confirmDeleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  denouncePBProcStepLinkObjFields: any[] = [];
  denouncePBProcStepObjFields: any[] = [];

  showingProcStepLinks: ProcStepLinkModel[] = [];
  showingProcSteps: ProcStepModel[] = [];
  numOfPageProcStepLink: number = 0;
  numOfPageProcStep: number = 0;

  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'asc';
  sortBy: string = 'seqNum';

  title: string = 'denounce_management-config_proc_step-delete-title';
  subTitle: string = 'denounce_management-config_proc_step-delete-content';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _denounceService: DenounceService,
    private _layerListService: LayerListService,
    private _basicService: BasicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getDenouncePBProcStepLinkObjField();
    this._getDenouncePBProcStepObjField();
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

  handleSearchDenouncePBProcStepLink($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getListPagingDenouncePBProcStepLink();
  }

  handleChangePageDenouncePBProcStepLink($event) {
    this.page = $event as number;
    this._getListPagingDenouncePBProcStepLink();
  }

  handleSearchDenouncePBProcStep($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getListPagingDenouncePBProcStep();
  }

  handleChangePageDenouncePBProcStep($event) {
    this.page = $event as number;
    this._getListPagingDenouncePBProcStep();
  }

  handleOpenUpdateModal($event, data: ProcStepModel) {
    const id = data.id;
    if (!id) return;
    this._createModal.open(this.denouncePBProcStepObjFields, data.id, 'update');
  }

  handleOpenDeleteModal($event, data: ProcStepModel) {
    // this._confirmDeleteModal.open(data.id);
  }

  handleOpenConfigApplicantDenounceModal($event, data: ProcStepModel) {
    this._confirmDeleteModal.open(data.id);
  }

  handleSubmitDelete($event) {
    const id = $event.id;
    if (!id) return;
  }

  handleSubmitActionProcStep($event) {
    const data = $event?.data;
    const id = $event?.id;
    if (!data || !id) return;
    this._updateDenouncePBProcStep(id, data);
  }

  //#endregion

  //#region Data

  private _getDenouncePBProcStepLinkObjField() {
    this._layerListService
      .getLayerFields('DenouncePBProcStepLink', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.denouncePBProcStepLinkObjFields = result.data;
            this._getListPagingDenouncePBProcStepLink();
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

  private _getDenouncePBProcStepObjField() {
    this._layerListService.getLayerFields('DenouncePBProcStep', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.denouncePBProcStepObjFields = result.data;
          this._getListPagingDenouncePBProcStep();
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

  private _getListPagingDenouncePBProcStepLink() {
    this._denounceService
      .getListPagingDenouncePBProcStepLink(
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

  private _getListPagingDenouncePBProcStep() {
    this._denounceService
      .getListPagingDenouncePBProcStep(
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

  private _updateDenouncePBProcStep(id: string, data) {
    this._denounceService.updateDenouncePBProcStep(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._createModal.close();
          this._toastrService.success(
            this._translateService.instant(
              'busi-proc-config-procstep_update-success'
            )
          );
          this._getListPagingDenouncePBProcStep();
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
    this._getListPagingDenouncePBProcStepLink();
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

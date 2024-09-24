import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ViolationInspectionTeamService } from '../shared/services/voilation-inspectionteam.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ViolationService } from '@app/pages/violation-management/shared/services/violation.service';
import { ViolationLetterModalAssignCompleteComponent } from '@app/pages/violation-management/reused/modal-assign-complete/modal-assign-complete.component';
import { ViolationLetterModalAssignComponent } from '@app/pages/violation-management/reused/modal-assign/modal-assign.component';
import { ModalAssignFinishComponent } from '@app/pages/violation-management/reused/modal-assign-finish/modal-assign-finish.component';

@Component({
  selector: 'app-inspectionteam-inspect',
  templateUrl: './inspectionteam-inspect.component.html',
  styleUrls: ['./inspectionteam-inspect.component.scss'],
})
export class InspectionteamInspectComponent implements OnInit {
  //#region Variables

  // objectField
  objClassCode: string = 'HAV_Violations';
  objClassSubCode: string = '';
  objFields: any[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //pagination
  listData: any;
  numOfPage: number = 0;
  page: number = 1;
  pageSize: number = 10;
  //search & sort
  searchKey: string = '';
  sortOrder: string = 'desc';
  sortBy: string = 'createdAt';
  baseStepType: string = 'currBaseStepCode';
  currBaseStepCode: string = 'HAV_RECEIVE';
  userId: string = '';
  isShowLoading: boolean = false;

  //delete modal
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  @ViewChild(ViolationLetterModalAssignCompleteComponent)
  assignCompleteModal: ViolationLetterModalAssignCompleteComponent;
  @ViewChild(ViolationLetterModalAssignComponent)
  assignModal: ViolationLetterModalAssignComponent;
  @ViewChild(ModalAssignFinishComponent)
  assignFinishModal: ModalAssignFinishComponent;
  assignees: any[] = [];
  title: string;
  subTitle: string;
  modalType: string;
  //#region

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private routerService: Router,
    public translate: TranslateService,
    private _violationInspectionTeamService: ViolationInspectionTeamService,
    private _layerListService: LayerListService,
    private _violationService: ViolationService
  ) {}

  //#region Lifecycle Hook
  ngOnInit(): void {
    this._getObjField();
  }
  //#endregion

  //#region  Event
  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;

            this._getListPagingViolation();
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
  private _getListPagingViolation() {
    this._violationService
      .getListPagingAdmstrViolationPBDocProcStep(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        {
          isLatest: true,
          [this.baseStepType]: this.currBaseStepCode,
          assigneeId: this.userId,
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.listData = data.content;
            this.numOfPage = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.changeUrl();
        }
      );
  }

  changePage($event) {
    this.page = $event as number;
    this._getListPagingViolation();
  }
  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getListPagingViolation();
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  create() {
    this.routerService.navigate(
      [`violation-management/inspectionteam-inspect/create`],
      { queryParams: {} }
    );
  }

  delete(data: any) {
    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(data.violation.id);
  }

  submitDelete(data) {
    this._violationInspectionTeamService
      .deletevViolationInpectionTeam(data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this.translate.instant('global_delete_success')
            );
            this._getListPagingViolation();
            this._deleteModal.close();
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

  edit(data: any) {
    this.routerService.navigate(
      [`violation-management/inspectionteam-inspect/update`, data.violation.id],
      { queryParams: {} }
    );
  }

  detail(id: string) {
    this.routerService.navigate(
      [`violation-management/inspectionteam-inspect/detail`, id],
      { queryParams: {} }
    );
  }
  handleOpenAssignModal($event, nextProcStepLink, listData) {
    this._getAdmstrViolationPBProcStepLink(nextProcStepLink, listData);
  }
  handleAssign($event) {
    const data = $event;
    if (!data) return;
    this._assign(data);
  }
  handleAssignComplete($event) {
    const data = $event;
    if (!data) return;

    if (data.ViolationId) {
      this._accept(data);
      return;
    }

    this._assign(data);
  }
  getStyle(styleUI) {
    const style = JSON.parse(styleUI);
    return style;
  }
  //#endregion

  //#region Data

  private _assign(data) {
    this._violationService.assignAdmstrViolationPBDocProcStep(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.assignModal?.close();
          this.assignFinishModal?.close();
          this.assignCompleteModal?.close();
          this._getListPagingViolation()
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
  private _accept(data) {
    this._violationService.acceptAdmstrViolationPBDocProcStep(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.assignModal?.close();
          this.assignFinishModal?.close();
          this.assignCompleteModal?.close();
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
  private _getAdmstrViolationPBProcStepLink(data, listData) {
    const nextProcStepLinkId = data?.nextAdmstrViolationProcStepLinks[0]?.id;
    if (!nextProcStepLinkId) return;

    this._violationService.getAdmstrViolationPBProcStepLink(nextProcStepLinkId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStepLink = result.data;

          const AssignHandleViolations = [
            {
              ViolationId: data?.violation?.id,
              nextProcStepLinkId: nextProcStepLinkId,
            },
          ];

          if (!procStepLink?.source || !procStepLink?.target) {
            this.assignCompleteModal.open(
              data?.name,
              AssignHandleViolations
            );
            return;
          }

          const procStepId = procStepLink?.target?.id;
          this._getAdmstrViolationPBProcStep(
            procStepId,
            data,
            listData,
            AssignHandleViolations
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
  private _getAdmstrViolationPBProcStep(
    procStepId,
    nextProcStepLink,
    listData,
    AssignHandleViolations
  ) {
    this._violationService.getAdmstrViolationPBProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'HAV_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              AssignHandleViolations,
              isLatest
            );
            return;
          }

          this._getAssigneeAdmstrViolationPBDocProcStep(
            nextProcStepLink,
            listData,
            AssignHandleViolations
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
  private _getAssigneeAdmstrViolationPBDocProcStep(
    nextProcStepLink,
    listData,
    AssignHandleViolations
  ) {
    this._violationService
      .getAssigneeAdmstrViolationPBDocProcStep(nextProcStepLink?.nextAdmstrViolationProcStepLinks[0]?.id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;

            this.assignModal.open(
              nextProcStepLink?.name,
              AssignHandleViolations,
              listData,
              this.assignees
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
  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel();
    for (let field of this.objFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  filterObjFields() {
    const desiredFields = [
      'MakingRecordPlace',
      'MakingRecordReason',
      'Organization',
      'Person',
      'Participants',
      'Behavior',
      'HandOverDate',
      'DataSource',
    ];
    const result = this.objFields.filter((objField) =>
      desiredFields.includes(objField.code)
    );
    return result;
  }

  formatDateTime(dateTimeStr: string): string {
    const date = new Date(dateTimeStr);
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  }
  //#endregion
}

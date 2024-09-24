import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ViolationLetterModalAssignCompleteComponent } from '@app/pages/violation-management/reused/modal-assign-complete/modal-assign-complete.component';
import { ViolationLetterModalAssignComponent } from '@app/pages/violation-management/reused/modal-assign/modal-assign.component';
import { ViolationService } from '@app/pages/violation-management/shared/services/violation.service';
import { ViolationInspectionTeamService } from '@app/pages/violation-management/shared/services/voilation-inspectionteam.service';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss'],
})
export class DetailDocumentComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViolationLetterModalAssignComponent)
  assignModal: ViolationLetterModalAssignComponent;
  @ViewChild(ViolationLetterModalAssignCompleteComponent)
  assignCompleteModal: ViolationLetterModalAssignCompleteComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  objClassCode: string = 'HAV_Violations';
  objFields: any[] = [];
  AdmstrViolationPBDocProcSteps: any[] = [];
  violation: any;
  AdmstrViolationPBDocProcStep: string = '';
  pageSubTitle: string = '';
  selectedPBProcStepId: string;
  selectedAdmstrViolationPBId: string;
  AdmstrViolationPBDocProcStepDetail: any;
  assignee: string;
  assignees: any[] = [];
  nextAdmstrViolationProcStepLinks: any;
  isAssigned: boolean = false;
  userId: string = '';
  showInformationType: boolean;

  //#endregion

  //#region Constructor

  constructor(
    private router: Router,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _violationService: ViolationService,
    private _violationInspectionTeamService: ViolationInspectionTeamService,
    private _basicService: BasicService,
    private _layerListService: LayerListService
  ) {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);

    this._activatedRoute.params.subscribe((params) => {
      this.AdmstrViolationPBDocProcStep = params.page?.replaceAll('-', '_');
      this.pageSubTitle = `violation_management-${this.AdmstrViolationPBDocProcStep}-page-title`;
      this.selectedPBProcStepId = params.AdmstrViolationPBDocProcStepId;
      this.selectedAdmstrViolationPBId = params.AdmstrViolationPBId;
      this._getAdmstrViolationPB(this.selectedAdmstrViolationPBId);
    });

    this._activatedRoute.queryParams.subscribe((queryParams) => {
      const currentTab = queryParams.currentTab;
      this.isAssigned = currentTab !== 'unassigned';
      this.checkRoute(currentTab);
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
    if (this.selectedPBProcStepId !== this.selectedAdmstrViolationPBId)
      this._getAdmstrViolationPBDocProcStep(this.selectedPBProcStepId);
    else this._getListPagingAdmstrViolationPBDocProcStep(this.selectedAdmstrViolationPBId);
  }

  //#endregion

  //#region Event

  handleChangeTab($event) {}

  handleBack($event) {
    this.back();
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    this._getAdmstrViolationPBProcStepLink(nextProcStepLink, item);
  }

  handleAssign(data) {
    if (!data) return;
    this._assign(data);
  }

  handleAssignComplete($event) {
    const data = $event;
    if (!data) return;

    if (data.violationId) {
      this._accept(data);
      return;
    }

    this._assign(data);
  }

  handleSaveInfoType($event) {
    const data = $event;
    if (!data) return;
    this._updateAdmstrViolationPB(this.selectedAdmstrViolationPBId, data);
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService.getLayerFields(this.objClassCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this._getListAdmstrViolationPBDocProcStep(this.selectedAdmstrViolationPBId);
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

  private _getListAdmstrViolationPBDocProcStep(id) {
    this._violationService
      .getListAdmstrViolationPBDocProcStep('assignedAt', 'desc', '', {
        violationId: id,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.AdmstrViolationPBDocProcSteps = result.data;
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

  private _getAdmstrViolationPB(id) {
    this._violationInspectionTeamService.readViolationInpectionTeam(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.violation = result.data;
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

  private _getAdmstrViolationPBProcStepLink(nextProcStepLink, item) {
    const nextProcStepLinkId = nextProcStepLink?.id;
    if (!nextProcStepLinkId) return;

    this._violationService.getAdmstrViolationPBProcStepLink(nextProcStepLinkId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStepLink = result.data;

          const assignDocs = [
            {
              violationId: item?.violation?.id,
              nextProcStepLinkId: nextProcStepLinkId,
            },
          ];

          if (!procStepLink?.source || !procStepLink?.target) {
            this.assignCompleteModal.open(nextProcStepLink?.name, assignDocs);
            return;
          }

          const procStepId = procStepLink?.target?.id;
          this._getAdmstrViolationPBProcStep(
            procStepId,
            nextProcStepLink,
            item,
            assignDocs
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

  private _getAdmstrViolationPBProcStep(procStepId, nextProcStepLink, item, assignDocs) {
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
              assignDocs,
              isLatest
            );
            return;
          }

          this._getAssigneeAdmstrViolationPBDocProcStep(
            nextProcStepLink,
            item,
            assignDocs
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

  private _getAssigneeAdmstrViolationPBDocProcStep(nextProcStepLink, item, assignDocs) {
    this._violationService
      .getAssigneeAdmstrViolationPBDocProcStep(nextProcStepLink?.id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;

            this.assignModal.open(
              nextProcStepLink?.name,
              assignDocs,
              item,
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

  private _assign(data) {
    this._violationService.assignAdmstrViolationPBDocProcStep(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.assignModal?.close();
          this.assignCompleteModal?.close();
          this.back();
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
          this.assignCompleteModal?.close();
          this.back();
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

  private _getAdmstrViolationPBDocProcStep(id) {
    this._violationService.getAdmstrViolationPBDocProcStep(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.AdmstrViolationPBDocProcStepDetail = result.data;

          if (this.AdmstrViolationPBDocProcStepDetail?.assignee?.firstName) {
            this.assignee =
              this.AdmstrViolationPBDocProcStepDetail?.assignee?.lastName +
              ' ' +
              this.AdmstrViolationPBDocProcStepDetail?.assignee?.firstName;
          }
          if (this.AdmstrViolationPBDocProcStepDetail?.nextAdmstrViolationProcStepLinks) {
            this.nextAdmstrViolationProcStepLinks =
              this.AdmstrViolationPBDocProcStepDetail?.nextAdmstrViolationProcStepLinks;
            for (let item of this.nextAdmstrViolationProcStepLinks) {
              if (item.styleUI) {
                item.styleUI = JSON.parse(item.styleUI);
              }
            }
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

  private _getListPagingAdmstrViolationPBDocProcStep(violationId) {
    this._violationService
      .getListPagingAdmstrViolationPBDocProcStep(1, 10, 'id', 'asc', '', {
        violationId: violationId,
        isLatest: true,
        assigneeId: this.userId,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.AdmstrViolationPBDocProcStepDetail = data?.content?.[0];

            if (this.AdmstrViolationPBDocProcStepDetail?.assignee?.firstName) {
              this.assignee =
                this.AdmstrViolationPBDocProcStepDetail?.assignee?.lastName +
                ' ' +
                this.AdmstrViolationPBDocProcStepDetail?.assignee?.firstName;
            }
            if (this.AdmstrViolationPBDocProcStepDetail?.nextAdmstrViolationProcStepLinks) {
              this.nextAdmstrViolationProcStepLinks =
                this.AdmstrViolationPBDocProcStepDetail?.nextAdmstrViolationProcStepLinks;
              for (let item of this.nextAdmstrViolationProcStepLinks) {
                if (item.styleUI) {
                  item.styleUI = JSON.parse(item.styleUI);
                }
              }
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

  private _updateAdmstrViolationPB(id, data) {
    this._violationInspectionTeamService.updateViolationInpectionTeam(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getAdmstrViolationPB(id);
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

  back() {
    this._basicService.backToPreviousPage(
      `violation-management/${this.AdmstrViolationPBDocProcStep}`
    );
  }

  checkRoute(currentTab) {
    const currentRoute = this.router.url;
    if (currentRoute.startsWith('/violation-management/violation-letter-handling')) {
      this.showInformationType = true;
    } else if (
      currentRoute.startsWith('/violation-management/submit-department-leader')
    ) {
      this.showInformationType =
        currentTab !== 'unassigned' && currentTab !== 'assigned';
    } else {
      this.showInformationType = false;
    }
  }

  //#endregion
}

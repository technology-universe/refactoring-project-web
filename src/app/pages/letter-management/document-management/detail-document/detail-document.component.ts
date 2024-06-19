import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { LetterModalAssignCompleteComponent } from '@app/pages/letter-management/reused/modal-assign-complete/modal-assign-complete.component';
import { LetterModalAssignComponent } from '@app/pages/letter-management/reused/modal-assign/modal-assign.component';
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

  @ViewChild(LetterModalAssignComponent)
  assignModal: LetterModalAssignComponent;
  @ViewChild(LetterModalAssignCompleteComponent)
  assignCompleteModal: LetterModalAssignCompleteComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  objClassCode: string = 'PBLetter';
  objFields: any[] = [];
  PBLetterDocProcSteps: any[] = [];
  letter: any;
  PBLetterDocProcStep: string = '';
  pageSubTitle: string = '';
  selectedPBProcStepId: string;
  selectedPBLetterId: string;
  PBLetterDocProcStepDetail: any;
  assignee: string;
  assignees: any[] = [];
  nextLetterProcStepLinks: any;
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
    private _letterService: LetterService,
    private _basicService: BasicService,
    private _layerListService: LayerListService
  ) {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);

    this._activatedRoute.params.subscribe((params) => {
      this.PBLetterDocProcStep = params.page?.replaceAll('-', '_');
      this.pageSubTitle = `letter_management-${this.PBLetterDocProcStep}-page-title`;
      this.selectedPBProcStepId = params.PBLetterDocProcStepId;
      this.selectedPBLetterId = params.PBLetterId;
      this._getPBLetter(this.selectedPBLetterId);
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
    if (this.selectedPBProcStepId !== this.selectedPBLetterId)
      this._getPBLetterDocProcStep(this.selectedPBProcStepId);
    else this._getListPagingPBLetterDocProcStep(this.selectedPBLetterId);
  }

  //#endregion

  //#region Event

  handleChangeTab($event) {}

  handleBack($event) {
    this.back();
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    this._getPBLetterProcStepLink(nextProcStepLink, item);
  }

  handleAssign(data) {
    if (!data) return;
    this._assign(data);
  }

  handleAssignComplete($event) {
    const data = $event;
    if (!data) return;

    if (data.letterId) {
      this._accept(data);
      return;
    }

    this._assign(data);
  }

  handleSaveInfoType($event) {
    const data = $event;
    if (!data) return;
    this._updatePBLetter(this.selectedPBLetterId, data);
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService.getLayerFields(this.objClassCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this._getListPBLetterDocProcStep(this.selectedPBLetterId);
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

  private _getListPBLetterDocProcStep(id) {
    this._letterService
      .getListPBLetterDocProcStep('assignedAt', 'desc', '', {
        letterId: id,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.PBLetterDocProcSteps = result.data;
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

  private _getPBLetter(id) {
    this._letterService.getPBLetter(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.letter = result.data;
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

  private _getPBLetterProcStepLink(nextProcStepLink, item) {
    const nextProcStepLinkId = nextProcStepLink?.id;
    if (!nextProcStepLinkId) return;

    this._letterService.getPBLetterProcStepLink(nextProcStepLinkId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStepLink = result.data;

          const assignDocs = [
            {
              letterId: item?.letter?.id,
              nextProcStepLinkId: nextProcStepLinkId,
            },
          ];

          if (!procStepLink?.source || !procStepLink?.target) {
            this.assignCompleteModal.open(nextProcStepLink?.name, assignDocs);
            return;
          }

          const procStepId = procStepLink?.target?.id;
          this._getPBLetterProcStep(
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

  private _getPBLetterProcStep(procStepId, nextProcStepLink, item, assignDocs) {
    this._letterService.getPBLetterProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'LTR_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              assignDocs,
              isLatest
            );
            return;
          }

          this._getAssigneePBLetterDocProcStep(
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

  private _getAssigneePBLetterDocProcStep(nextProcStepLink, item, assignDocs) {
    this._letterService
      .getAssigneePBLetterDocProcStep(nextProcStepLink?.id)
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
    this._letterService.assignPBLetterDocProcStep(data).subscribe(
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
    this._letterService.acceptPBLetterDocProcStep(data).subscribe(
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

  private _getPBLetterDocProcStep(id) {
    this._letterService.getPBLetterDocProcStep(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.PBLetterDocProcStepDetail = result.data;

          if (this.PBLetterDocProcStepDetail?.assignee?.firstName) {
            this.assignee =
              this.PBLetterDocProcStepDetail?.assignee?.lastName +
              ' ' +
              this.PBLetterDocProcStepDetail?.assignee?.firstName;
          }
          if (this.PBLetterDocProcStepDetail?.nextLetterProcStepLinks) {
            this.nextLetterProcStepLinks =
              this.PBLetterDocProcStepDetail?.nextLetterProcStepLinks;
            for (let item of this.nextLetterProcStepLinks) {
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

  private _getListPagingPBLetterDocProcStep(letterId) {
    this._letterService
      .getListPagingPBLetterDocProcStep(1, 10, 'id', 'asc', '', {
        letterId: letterId,
        isLatest: true,
        assigneeId: this.userId,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.PBLetterDocProcStepDetail = data?.content?.[0];

            if (this.PBLetterDocProcStepDetail?.assignee?.firstName) {
              this.assignee =
                this.PBLetterDocProcStepDetail?.assignee?.lastName +
                ' ' +
                this.PBLetterDocProcStepDetail?.assignee?.firstName;
            }
            if (this.PBLetterDocProcStepDetail?.nextLetterProcStepLinks) {
              this.nextLetterProcStepLinks =
                this.PBLetterDocProcStepDetail?.nextLetterProcStepLinks;
              for (let item of this.nextLetterProcStepLinks) {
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

  private _updatePBLetter(id, data) {
    this._letterService.updatePBLetter(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getPBLetter(id);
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
      `letter-management/${this.PBLetterDocProcStep}`
    );
  }

  checkRoute(currentTab) {
    const currentRoute = this.router.url;
    if (currentRoute.startsWith('/letter-management/letter-handling')) {
      this.showInformationType = true;
    } else if (
      currentRoute.startsWith('/letter-management/submit-department-leader')
    ) {
      this.showInformationType =
        currentTab !== 'unassigned' && currentTab !== 'assigned';
    } else {
      this.showInformationType = false;
    }
  }

  //#endregion
}

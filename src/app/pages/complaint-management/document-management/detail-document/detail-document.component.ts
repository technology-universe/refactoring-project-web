import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ComplaintModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ComplaintModalAssignCompleteComponent } from '../../reused/modal-assign-complete/modal-assign-complete.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';

@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss'],
})
export class DetailDocumentComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ComplaintModalAssignComponent)
  assignModal: ComplaintModalAssignComponent;
  @ViewChild(ComplaintModalAssignCompleteComponent)
  assignCompleteModal: ComplaintModalAssignCompleteComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  objClassCode: string = 'ComplainLetter';
  objFields: any[] = [];
  complainPBDocProcSteps: any[] = [];
  complainLetter: any;
  complainPBDocProcStep: string = '';
  pageSubTitle: string = '';
  selectedPBProcStepId: string;
  selectedComplainLetterId: string;
  complainPBDocProcStepDetail: any;
  assignee: string;
  assignees: any[] = [];
  nextProcStepLinks: any;
  isAssigned: boolean = false;
  userId: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _complaintService: ComplaintService,
    private _basicService: BasicService,
    private _layerListService: LayerListService
  ) {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);

    this._activatedRoute.params.subscribe((params) => {
      this.complainPBDocProcStep = params.page?.replaceAll('-', '_');
      this.pageSubTitle = `complaint_management-${this.complainPBDocProcStep}-page-title`;
      this.selectedPBProcStepId = params.complainPBDocProcStepId;
      this.selectedComplainLetterId = params.complainLetterId;
      this._getComplainLetter(this.selectedComplainLetterId);
    });

    this._activatedRoute.queryParams.subscribe((queryParams) => {
      this.isAssigned = queryParams?.isAssigned === 'true' ? true : false;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
    if (this.selectedPBProcStepId !== this.selectedComplainLetterId)
      this._getComplainPBDocProcStep(this.selectedPBProcStepId);
    else
      this._getListPagingComplainPBDocProcStep(this.selectedComplainLetterId);
  }

  //#endregion

  //#region Event

  handleChangeTab($event) {}

  handleBack($event) {
    this.back();
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    this._getComplainPBProcStepLink(nextProcStepLink, item);
  }

  handleAssign(data) {
    if (!data) return;
    this._assign(data);
  }

  handleAssignComplete($event) {
    const data = $event;
    if (!data) return;

    if (data.documentId) {
      this._accept(data);
      return;
    }

    this._assign(data);
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService.getLayerFields(this.objClassCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this._getListComplainPBDocProcStep(this.selectedComplainLetterId);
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

  private _getListComplainPBDocProcStep(id) {
    this._complaintService
      .getListComplainPBDocProcStep('assignedAt', 'desc', '', {
        documentId: id,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.complainPBDocProcSteps = result.data;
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

  private _getComplainLetter(id) {
    this._complaintService.getComplainLetter(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.complainLetter = result.data;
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

  private _getComplainPBProcStepLink(nextProcStepLink, item) {
    const nextProcStepLinkId = nextProcStepLink?.id;
    if (!nextProcStepLinkId) return;

    this._complaintService
      .getComplainPBProcStepLink(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const procStepLink = result.data;

            const assignDocs = [
              {
                documentId: item?.complainLetter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];

            if (!procStepLink?.source || !procStepLink?.target) {
              this.assignCompleteModal.open(nextProcStepLink?.name, assignDocs);
              return;
            }

            const procStepId = procStepLink?.target?.id;
            this._getComplainPBProcStep(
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

  private _getComplainPBProcStep(
    procStepId,
    nextProcStepLink,
    item,
    assignDocs
  ) {
    this._complaintService.getComplainPBProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'COMPLAIN_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              assignDocs,
              isLatest
            );
            return;
          }

          this._getAssigneeComplainPBDocProcStep(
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

  private _getAssigneeComplainPBDocProcStep(
    nextProcStepLink,
    item,
    assignDocs
  ) {
    this._complaintService
      .getAssigneeComplainPBDocProcStep(nextProcStepLink?.id)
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
    this._complaintService.assignComplainPBDocProcStep(data).subscribe(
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
    this._complaintService.acceptComplainPBDocProcStep(data).subscribe(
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

  private _getComplainPBDocProcStep(id) {
    this._complaintService.getComplainPBDocProcStep(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.complainPBDocProcStepDetail = result.data;

          if (this.complainPBDocProcStepDetail?.assignee?.firstName) {
            this.assignee =
              this.complainPBDocProcStepDetail?.assignee?.lastName +
              ' ' +
              this.complainPBDocProcStepDetail?.assignee?.firstName;
          }
          if (this.complainPBDocProcStepDetail?.nextProcStepLinks) {
            this.nextProcStepLinks =
              this.complainPBDocProcStepDetail?.nextProcStepLinks;
            for (let item of this.nextProcStepLinks) {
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

  private _getListPagingComplainPBDocProcStep(documentId) {
    this._complaintService
      .getListPagingComplainPBDocProcStep(1, 10, 'id', 'asc', '', {
        documentId: documentId,
        isLatest: true,
        assigneeId: this.userId,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.complainPBDocProcStepDetail = data?.content?.[0];

            if (this.complainPBDocProcStepDetail?.assignee?.firstName) {
              this.assignee =
                this.complainPBDocProcStepDetail?.assignee?.lastName +
                ' ' +
                this.complainPBDocProcStepDetail?.assignee?.firstName;
            }
            if (this.complainPBDocProcStepDetail?.nextProcStepLinks) {
              this.nextProcStepLinks =
                this.complainPBDocProcStepDetail?.nextProcStepLinks;
              for (let item of this.nextProcStepLinks) {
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

  //#endregion

  //#region Method

  back() {
    this._basicService.backToPreviousPage(
      `complaint-management/${this.complainPBDocProcStep}/document-management`
    );
  }

  //#endregion
}

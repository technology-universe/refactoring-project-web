import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ComplaintModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ComplaintModalAssignCompleteComponent } from '../../reused/modal-assign-complete/modal-assign-complete.component';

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

  complainPBDocProcStep: string = '';
  pageSubTitle: string = '';
  selectedPBProcStepId: string;
  selectedComplainLetterId: string;
  complainPBDocProcStepDetail: any;
  assignee: string;
  assignees: any[] = [];
  nextProcStepLinks: any;
  isAssigned: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _complaintService: ComplaintService,
    private _basicService: BasicService,
    private _routerService: Router
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.complainPBDocProcStep = params.page?.replaceAll('-', '_');
      this.pageSubTitle = `complaint_management-${this.complainPBDocProcStep}-page-title`;
    });

    const routerState = this._routerService.getCurrentNavigation().extras.state;
    this.selectedPBProcStepId = routerState.complainPBDocProcStepId;
    this.selectedComplainLetterId = routerState.complainLetterId;
    this.isAssigned = routerState.isAssigned;
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getComplainPBDocProcStep(this.selectedPBProcStepId);
  }

  //#endregion

  //#region Event

  handleChangeTab($event) {}

  handleBack($event) {
    this.back();
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    const id = nextProcStepLink?.id;
    if (!id) return;
    this._getComplainPBProcStepLink(id, nextProcStepLink, item);
  }

  handleAssign(data) {
    if (!data) return;
    this._assign(data);
  }

  //#endregion

  //#region Data

  private _getComplainPBProcStepLink(
    nextProcStepLinkId,
    nextProcStepLink,
    item
  ) {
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

            this._getAssigneeComplainPBDocProcStep(
              nextProcStepLinkId,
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
    nextProcStepLinkId,
    nextProcStepLink,
    item,
    assignDocs
  ) {
    this._complaintService
      .getAssigneeComplainPBDocProcStep(nextProcStepLinkId)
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

  //#endregion

  //#region Method

  back() {
    this._basicService.backToPreviousPage(
      `complaint-management/${this.complainPBDocProcStep}/document-management`
    );
  }

  //#endregion
}

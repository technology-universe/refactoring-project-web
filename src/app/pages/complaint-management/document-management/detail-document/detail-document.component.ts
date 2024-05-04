import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ComplaintModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss'],
})
export class DetailDocumentComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ComplaintModalAssignComponent)
  assignModal: ComplaintModalAssignComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  complainPBDocProcStep: string = '';
  pageSubTitle: string = '';
  selectedPBProcStepId: string;
  selectedDocumentId: string;
  documentDetail: any;
  assignee: string;
  assignees: any[] = [];
  nextProcStepLinks: any;

  //#endregion

  //#region Constructor

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _complaintService: ComplaintService,
    private _basicService: BasicService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.complainPBDocProcStep = params.page?.replaceAll('-', '_');
      this.pageSubTitle = `complaint_management-${this.complainPBDocProcStep}-page-title`;
      this.selectedPBProcStepId = params.id;
      this.selectedDocumentId = params.id2;
    });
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
    this._getAssigneeComplainPBDocProcStep(id, nextProcStepLink, item);
  }

  handleAssign(data) {
    if (!data) return;
    this._assign(data);
  }

  //#endregion

  //#region Data

  private _getAssigneeComplainPBDocProcStep(
    nextProcStepLinkId,
    nextProcStepLink,
    item
  ) {
    this._complaintService
      .getAssigneeComplainPBDocProcStep(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;
            const assignDocs = [
              {
                documentId: item?.complainLetter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];
            this.assignModal?.open(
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
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.assignModal.close();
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
          this.documentDetail = result.data;

          if (this.documentDetail?.assignee?.firstName) {
            this.assignee =
              this.documentDetail?.assignee?.lastName +
              ' ' +
              this.documentDetail?.assignee?.firstName;
          }
          if (this.documentDetail?.nextProcStepLinks) {
            this.nextProcStepLinks = this.documentDetail?.nextProcStepLinks;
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

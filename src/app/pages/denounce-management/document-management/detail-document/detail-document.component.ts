
import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { DenounceModalAssignComponent } from '@app/pages/denounce-management/reused/modal-assign/modal-assign.component';
import { DenounceModalAssignCompleteComponent } from '@app/pages/denounce-management/reused/modal-assign-complete/modal-assign-complete.component';
import { DenounceService } from '@app/core/services/denounce/denounce.service';

@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss']
})
export class DetailDocumentComponent implements OnInit {
  //#region Input, Output

  @ViewChild(DenounceModalAssignComponent)
  assignModal: DenounceModalAssignComponent;
  @ViewChild(DenounceModalAssignCompleteComponent)
  assignCompleteModal: DenounceModalAssignCompleteComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  objClassCode: string = 'DenounceLetter';
  objFields: any[] = [];
  denouncePBDocProcSteps: any[] = [];
  denounceLetter: any;
  denouncePBDocProcStep: string = '';
  pageSubTitle: string = '';
  selectedPBProcStepId: string;
  selectedDenounceLetterId: string;
  denouncePBDocProcStepDetail: any;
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
    private _denounceService: DenounceService,
    private _basicService: BasicService,
    private _layerListService: LayerListService
  ) {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);

    this._activatedRoute.params.subscribe((params) => {
      this.denouncePBDocProcStep = params.page?.replaceAll('-', '_');
      this.pageSubTitle = `denounce_management-${this.denouncePBDocProcStep}-page-title`;
      this.selectedPBProcStepId = params.denouncePBDocProcStepId;
      this.selectedDenounceLetterId = params.denounceLetterId;
      this._getDenounceLetter(this.selectedDenounceLetterId);
    });

    this._activatedRoute.queryParams.subscribe((queryParams) => {
      this.isAssigned = queryParams?.isAssigned === 'true';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
    if (this.selectedPBProcStepId !== this.selectedDenounceLetterId)
      this._getDenouncePBDocProcStep(this.selectedPBProcStepId);
    else
      this._getListPagingDenouncePBDocProcStep(this.selectedDenounceLetterId);
  }

  //#endregion

  //#region Event

  handleChangeTab($event) {}

  handleBack($event) {
    this.back();
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    this._getDenouncePBProcStepLink(nextProcStepLink, item);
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
          this._getListDenouncePBDocProcStep(this.selectedDenounceLetterId);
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

  private _getListDenouncePBDocProcStep(id) {
    this._denounceService
      .getListDenouncePBDocProcStep('assignedAt', 'desc', '', {
        documentId: id,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.denouncePBDocProcSteps = result.data;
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

  private _getDenounceLetter(id) {
    this._denounceService.getDenounceLetter(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.denounceLetter = result.data;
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

  private _getDenouncePBProcStepLink(nextProcStepLink, item) {
    const nextProcStepLinkId = nextProcStepLink?.id;
    if (!nextProcStepLinkId) return;

    this._denounceService
      .getDenouncePBProcStepLink(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const procStepLink = result.data;

            const assignDocs = [
              {
                documentId: item?.denounceLetter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];

            if (!procStepLink?.source || !procStepLink?.target) {
              this.assignCompleteModal.open(nextProcStepLink?.name, assignDocs);
              return;
            }

            const procStepId = procStepLink?.target?.id;
            this._getDenouncePBProcStep(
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

  private _getDenouncePBProcStep(
    procStepId,
    nextProcStepLink,
    item,
    assignDocs
  ) {
    this._denounceService.getDenouncePBProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'DENOUNCE_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              assignDocs,
              isLatest
            );
            return;
          }

          this._getAssigneeDenouncePBDocProcStep(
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

  private _getAssigneeDenouncePBDocProcStep(
    nextProcStepLink,
    item,
    assignDocs
  ) {
    this._denounceService
      .getAssigneeDenouncePBDocProcStep(nextProcStepLink?.id)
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
    this._denounceService.assignDenouncePBDocProcStep(data).subscribe(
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
    this._denounceService.acceptDenouncePBDocProcStep(data).subscribe(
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

  private _getDenouncePBDocProcStep(id) {
    this._denounceService.getDenouncePBDocProcStep(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.denouncePBDocProcStepDetail = result.data;

          if (this.denouncePBDocProcStepDetail?.assignee?.firstName) {
            this.assignee =
              this.denouncePBDocProcStepDetail?.assignee?.lastName +
              ' ' +
              this.denouncePBDocProcStepDetail?.assignee?.firstName;
          }
          if (this.denouncePBDocProcStepDetail?.nextProcStepLinks) {
            this.nextProcStepLinks =
              this.denouncePBDocProcStepDetail?.nextProcStepLinks;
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

  private _getListPagingDenouncePBDocProcStep(documentId) {
    this._denounceService
      .getListPagingDenouncePBDocProcStep(1, 10, 'id', 'asc', '', {
        documentId: documentId,
        isLatest: true,
        assigneeId: this.userId,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.denouncePBDocProcStepDetail = data?.content?.[0];

            if (this.denouncePBDocProcStepDetail?.assignee?.firstName) {
              this.assignee =
                this.denouncePBDocProcStepDetail?.assignee?.lastName +
                ' ' +
                this.denouncePBDocProcStepDetail?.assignee?.firstName;
            }
            if (this.denouncePBDocProcStepDetail?.nextProcStepLinks) {
              this.nextProcStepLinks =
                this.denouncePBDocProcStepDetail?.nextProcStepLinks;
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
      `denounce-management/${this.denouncePBDocProcStep}/document-management`
    );
  }

  //#endregion
}

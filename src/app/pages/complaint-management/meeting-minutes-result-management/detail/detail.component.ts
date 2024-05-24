import { Component, OnInit, Input, ViewChild } from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  @Input() centerPage: boolean;
  @Input() size: string = ModalSize.LG;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  showingData: any;
  objFields: any[] = [];
  attachedFiles: any[] = [];
  complainantMembers: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _complaintService: ComplaintService,
    private _authService: AuthService,
    private _toastrService: ToastrService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
  }

  //#endregion

  //#region Event

  handleClose($event) {
    this.close();
  }

  handleOpenDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }

  //#endregion

  //#region Data

  private _getComplainMeetingMinutesDiscussResult(id) {
    this._complaintService.getComplainMeetingMinutesDiscussResult(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          const complainLetterCode =
            data?.complainMeetingMinutesDiscuss?.complainLetterCode;
          if (complainLetterCode)
            this._getComplainLetterByCode(complainLetterCode);
          this.openModal();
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

  private _getComplainLetterByCode(code) {
    this._complaintService.getComplainLetterByCode(code).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          this.showingData = data?.[0];

          this.attachedFiles =
            this.showingData?.files?.map((attachedFile) => ({
              downloadFileURI: attachedFile.fileURL,
              fileName: attachedFile.fileName,
              name: attachedFile.name,
              type: attachedFile.fileType,
              fileSize: attachedFile.fileSize,
            })) ?? [];

          this.complainantMembers = this.showingData?.complainantMembers ?? [];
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

  open(objFields, id: any) {
    this.showingData = undefined;
    this.attachedFiles = [];
    this.complainantMembers = [];
    this.objFields = objFields;
    this._getComplainMeetingMinutesDiscussResult(id);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  openModal() {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  close() {
    this.modalReference.close();
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.View);
  }

  //#endregion
}

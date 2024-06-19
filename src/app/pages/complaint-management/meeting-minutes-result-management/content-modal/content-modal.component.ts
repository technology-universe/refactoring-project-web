import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TeamMembersModelShow } from '@app/pages/inspection-v2/shared/models/team.model';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CreateContentComponent } from '../create-content/create-content.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-content-modal',
  templateUrl: './content-modal.component.html',
  styleUrls: ['./content-modal.component.scss'],
})
export class ConfigModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('addTeamMemberModal') modal: any;
  @ViewChild(CreateContentComponent) actionModal: CreateContentComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;

  @Input() size: ModalSize;
  @Input() isCreatePage: boolean;
  @Input() inData: TeamMembersModelShow[];

  @Output() onSave = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  page = 1;
  pageSize = 10;
  searchKey: string = '';
  sortBy: string = 'createdAt';
  sortOrder: string = 'asc';
  objFields: any[] = [];
  data: any[] = [];
  showingData: any[] = [];
  complainMeetingMinutesDiscussId: string;

  title: string =
    'complaint_management-dialogue_result_management-delete_content-title';
  subTitle: string =
    'complaint_management-dialogue_result_management-delete_content-content';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _modalService: NgbModal,
    private _complaintService: ComplaintService
  ) {
    if (!this.size) this.size = ModalSize.LG;
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this._getComplainMeetingMinutesDiscuss();
  }

  handleOpenCreateModal($event) {
    this.actionModal.open(
      this.objFields,
      this.complainMeetingMinutesDiscussId,
      null,
      'create'
    );
  }

  handleOpenUpdateModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.actionModal.open(
      this.objFields,
      this.complainMeetingMinutesDiscussId,
      id,
      'update'
    );
  }

  handleOpenDeleteModal($event, item) {
    const data = {
      type: 'delete',
      id: item.id,
    };
    this.deleteModal.open(data);
  }

  handleActionSuccess($event) {
    this._getComplainMeetingMinutesDiscuss();
  }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const id = $event.id;
    if (!id) return;
    this._delete(id);
  }

  //#endregion

  //#region Data

  private _getComplainMeetingMinutesDiscuss() {
    this._complaintService
      .getComplainMeetingMinutesDiscuss(this.complainMeetingMinutesDiscussId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.data = result.data?.discussContents;
            this.showingData =
              this.searchKey?.length > 0
                ? this.data.filter(
                    (item) =>
                      this.searchKey
                        ?.toLowerCase()
                        ?.includes(item.question?.toLowerCase()) ||
                      this.searchKey
                        ?.toLowerCase()
                        ?.includes(item.answer?.toLowerCase()) ||
                      this.searchKey
                        ?.toLowerCase()
                        ?.includes(item.others?.toLowerCase()) ||
                      item.question
                        ?.toLowerCase()
                        ?.includes(this.searchKey?.toLowerCase()) ||
                      item.answer
                        ?.toLowerCase()
                        ?.includes(this.searchKey?.toLowerCase()) ||
                      item.others
                        ?.toLowerCase()
                        ?.includes(this.searchKey?.toLowerCase())
                  )
                : this.data;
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

  private _delete(id) {
    this._complaintService
      .deleteComplainMeetingMinutesDiscussContent(id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
            this._getComplainMeetingMinutesDiscuss();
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

  open(objFields, complainMeetingMinutesDiscussId) {
    this.objFields = objFields;
    this.complainMeetingMinutesDiscussId = complainMeetingMinutesDiscussId;
    this.searchKey = '';
    this._getComplainMeetingMinutesDiscuss();

    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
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

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}

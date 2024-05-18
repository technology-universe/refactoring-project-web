import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ViewEncapsulation,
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
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { MainService } from '@app/core/services/main/main.service';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'config-modal',
  templateUrl: './config-modal.component.html',
  styleUrls: ['./config-modal.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ConfigModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('addTeamMemberModal') modal: any;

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
  objClassCode: string = 'User';
  objClassSubCode: string = '';
  objFields: any[] = [];
  data: any[] = [];
  verificationMemberRoles: any[] = [];
  selectedVerificationMembers: any[] = [];
  selectedVerificationMemberIds: string[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _modalService: NgbModal,
    private _layerListService: LayerListService,
    private _userService: UserService,
    private _mainService: MainService
  ) {
    if (!this.size) this.size = ModalSize.LG;
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
    this._getVerificationMemberRole();
  }

  //#endregion

  //#region Event

  handleCheckAll($event) {
    this.selectedVerificationMemberIds = $event.checked
      ? this.data?.map((item) => item.id)
      : [];
  }

  handleSubmit($event) {
    const result = this.data?.filter((item) =>
      this.selectedVerificationMemberIds.includes(item.id)
    );

    const teamLeader = result?.filter(
      (item) => item?.verificationMemberRole?.code === 'TD'
    );

    if (teamLeader?.length !== 1) {
      this._toastrService.error(
        this._translateService.instant(
          'complaint_management-verification_team_management-member_view-invalid_leader_title'
        )
      );
      return;
    }

    this.onSave.emit(result);
  }

  handleSearch($event) {
    this.searchKey = $event.search_string;
    this._getListUser();
  }

  handleSelectVerificationMemberRole($event, item) {
    item.verificationMemberRole = $event.data;
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this._getListUser();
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

  private _getVerificationMemberRole() {
    this._mainService
      .getSortedListObjTypesByObjClass('InspectionTeamMembers', 'code', 'asc')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.verificationMemberRoles = result.data;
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

  private _getListUser() {
    this._userService.getListUsers(this.searchKey).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.data = result.data;
          this.data = this.data.map((item) => {
            const verificationMember = this.selectedVerificationMembers.find(
              (selectedVerificationMember) =>
                item.id === selectedVerificationMember.id
            );
            const result = { ...verificationMember, ...item };
            return result;
          });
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

  open(selectedVerificationMembers) {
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
    this.searchKey = '';
    this.selectedVerificationMembers = selectedVerificationMembers;
    this.selectedVerificationMemberIds =
      selectedVerificationMembers?.map(
        (selectedVerificationMember) => selectedVerificationMember.id
      ) ?? [];
    this._getListUser();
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

  getVerificationMemberRole(item) {
    const placeholder =
      'complaint_management-verification_team_management-member_role_edit-empty-title';
    if (!item?.verificationMemberRole?.code) return placeholder;

    const result = this.verificationMemberRoles.find(
      (verificationMemberRole) =>
        verificationMemberRole.code === item.verificationMemberRole.code
    );

    return result?.name ?? placeholder;
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}

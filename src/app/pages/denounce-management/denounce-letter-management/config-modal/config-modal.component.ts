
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
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DenounceService } from '@app/core/services/denounce/denounce.service';

@Component({
  selector: 'app-config-modal',
  templateUrl: './config-modal.component.html',
  styleUrls: ['./config-modal.component.scss']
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
  objClassCode: string = 'ApplicantDenounce';
  objClassSubCode: string = '';
  objFields: any[] = [];
  data: any[] = [];
  selectedApplicantDenounceIds: string[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _modalService: NgbModal,
    private _layerListService: LayerListService,
    private _denounceService: DenounceService
  ) {
    if (!this.size) this.size = ModalSize.LG;
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
  }

  //#endregion

  //#region Event

  handleCheckAll($event) {
    this.selectedApplicantDenounceIds = $event.checked
      ? this.data?.map((item) => item.id)
      : [];
  }

  handleSubmit($event) {
    const result = this.data?.filter((item) =>
      this.selectedApplicantDenounceIds.includes(item.id)
    );
    this.onSave.emit(result);
  }

  handleSearch($event) {
    this.searchKey = $event.search_string;
    this._getListApplicantDenounce();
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
            this._getListApplicantDenounce();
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

  private _getListApplicantDenounce() {
    this._denounceService
      .getListApplicantDenounce(this.sortBy, this.sortOrder, this.searchKey)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.data = result.data;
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

  open(selectedApplicantDenounces) {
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
    this.selectedApplicantDenounceIds =
      selectedApplicantDenounces?.map(
        (selectedApplicantDenounce) => selectedApplicantDenounce.id
      ) ?? [];
    this._getListApplicantDenounce();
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

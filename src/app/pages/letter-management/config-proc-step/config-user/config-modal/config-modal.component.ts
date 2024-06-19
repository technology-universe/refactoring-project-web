import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Constant } from '@app/core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';
import { UserService } from '@app/pages/user/shared/services/user.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { DepartmentModel } from '@app/shared/models/layerlist.model';
import { UserBPPermissionModel } from '@app/shared/models/user-permission.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-config-modal',
  templateUrl: './config-modal.component.html',
  styleUrls: ['./config-modal.component.scss']
})
export class ConfigModalComponent implements OnInit {
    defaultRoles = Constant.DEFAULT_ROLES;
  selectedBaseStepId: string;
  loading: boolean = true;

  @Input() listDepartment: DepartmentModel[] = [];
  selectedDepartment: DepartmentModel;

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('userBPPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  totalElements: number;
  groupPermissionId: string;

  allUsers: UsersModel[] = [];
  permUsers: UsersModel[] = [];
  showingUsers: UsersModel[] = [];
  selectionUsers: UsersModel[] = [];

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private _letterService: LetterService
  ) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  ngOnInit(): void {}

  clickLink() {
    this.onClick.emit(this.selectionUsers);
  }

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  open(baseStepId: string) {
    this.modalReference = this.modalService.open(this.modal, {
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
    this.page = 1;
    this.selectedBaseStepId = baseStepId;
    this.selectionUsers = [];
    this.searchKey = '';
    this.loadData(this.searchKey, this.selectedDepartment?.id,this.selectedBaseStepId);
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

  loadData( searchKey: string, departmentId: string,baseStepId: string) {
    this._letterService
      .getListLetterUsersByDepartmentId(this.page,searchKey, departmentId, baseStepId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.allUsers = result.data.content ;
            this.totalElements = result.data.totalElements;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }



  onCheck(user: UsersModel, isChecked: boolean) {
    if (isChecked) {
      this.selectionUsers.push(user);
    } else {
      this.selectionUsers = Basic.removeData(this.selectionUsers, user);
    }
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey, this.selectedDepartment?.id,this.selectedBaseStepId);
  }

  checkBox(user: UsersModel) {
    return this.selectionUsers.some(function (el) {
      return el.id === user.id;
    });
  }

  handleChangeDepartment() {
    this.page = 1;
    this.loadData(this.searchKey, this.selectedDepartment?.id,this.selectedBaseStepId);
  }
  handleChangePage($event) {
    this.page = $event as number;
    this.loadData(this.searchKey, this.selectedDepartment?.id,this.selectedBaseStepId);
  }
}


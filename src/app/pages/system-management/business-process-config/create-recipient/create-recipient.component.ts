import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { RecipientService } from '../shared/services/recipient.service';
import { UserService } from '../../shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { UsersModel } from '../../shared/models/user.model';
import { Basic } from '@core/lib/basic';
import { RecipientModel } from '../shared/models/recipient.model';
import { Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'bpc-create-recipient',
  templateUrl: './create-recipient.component.html',
  styleUrls: ['./create-recipient.component.scss']
})
export class CreateRecipientComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('userPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  page: number = 1;
  pageSize: number = 5;
  searchKey: string = "";

  stepId: string;

  allUsers: UsersModel[] = [];
  recipientUsers: UsersModel[] = [];
  showingUsers: UsersModel[] = [];
  selectionUsers: UsersModel[] = [];

  constructor(public authService: AuthService, private recipientService: RecipientService, private userService: UserService, public toast: ToastrService, 
    public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
  }

  clickLink(){
    let data = {
      stepId: this.stepId,
      selectionUsers: this.selectionUsers
    }
    this.onClick.emit(data);
  }

  open(stepId: string) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.searchKey = "";
    this.stepId = stepId;
    this.selectionUsers = [];
    this.loadData(this.searchKey, this.stepId);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

  loadData(searchKey: string, stepId: string){
    this.page = 1;
    this.getAllUser(searchKey);
    this.getRecipient(stepId);
  }

  getAllUser(searchKey: string){
    try {
      this.userService.getListUsers(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allUsers = [];
          this.allUsers = result.data;
          // for (let user of result.data) {
          //   if (user.role.code != "ADMIN") this.allUsers.push(user);
          // }
          this.getRecipient(this.stepId);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getRecipient(stepId: string){
    try {
      this.recipientService.getListRecipients(stepId, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.recipientUsers = [];
          let data = result.data as RecipientModel[];
          for (let item of data){
            this.recipientUsers.push(item.recipient)
          }
          this.showingUsers = Basic.diffArray(this.allUsers, this.recipientUsers);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onCheck(user: UsersModel, isChecked: boolean){
    if (isChecked) {
      this.selectionUsers.push(user)
    } else {
      this.selectionUsers = Basic.removeData(this.selectionUsers, user);
    }
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey, this.stepId);
  }

}

import { Component, OnInit, Input, SimpleChanges, ViewChild } from '@angular/core';
import { RecipientService } from '../shared/services/recipient.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActionRecipientModel, RecipientModel } from '../shared/models/recipient.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { UsersModel } from '../../shared/models/user.model';
import { Basic } from '@core/lib/basic';
import { CreateRecipientComponent } from '../create-recipient/create-recipient.component';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'bpc-recipient',
  templateUrl: './recipient.component.html',
  styleUrls: ['./recipient.component.scss']
})
export class RecipientComponent implements OnInit {
  @Input() stepId: string;
  showingData: RecipientModel[] = [];
  selectedUsers: string[] = [];
  searchKey: string = "";
  isCheckAll: boolean = false;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //delete
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //create
  @ViewChild(CreateRecipientComponent) createModal;
  
  constructor(public authService: AuthService, private recipientService: RecipientService, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {   
    this.stepId = changes.stepId.currentValue;  
    if (this.stepId) this.loadData(this.searchKey, this.stepId);
  }

  subscribeOnDeleteStep(){
    this.stepId = "";
  }

  loadData(searchKey: string, stepId: string){
    try {
      this.recipientService.getListRecipients(stepId, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data as RecipientModel[];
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

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    if (this.stepId) this.loadData(this.searchKey, this.stepId);
  }

  onCheckAll(){
    if (this.isCheckAll) {
      this.selectedUsers = [];
      for (let recipient of this.showingData){
        this.selectedUsers.push(recipient.recipient.id);
      }
    } else {
      this.selectedUsers = [];
    }
  }

  onCheck(recipient: RecipientModel, isChecked: boolean){
    if (isChecked) {
      this.selectedUsers = Basic.pushData(this.selectedUsers, recipient.recipient.id);
    } else {
      this.selectedUsers = Basic.removeData(this.selectedUsers, recipient.recipient.id);
    }

    if (this.selectedUsers.length === this.showingData.length) this.isCheckAll = true;
    else this.isCheckAll = false;
  }

  checkBox(user: UsersModel){
    if (this.isCheckAll) return this.isCheckAll;
    else {
      return Basic.isArrayIncludesObject(this.selectedUsers, user);
    }
  }

  delete(type:string, id: string){
    this.modalType = "delete";
    let data;
    if (type === "recipient"){
      this.title = "busi-proc-config-recipient_delete-title";
      this.subTitle = "busi-proc-config-recipient_delete-subtitle";
      data = {
        type: type,
        id: [id]
      }
    } else if (type === "multi-recipients"){
      this.title = "busi-proc-config-recipient_delete-all-title";
      this.subTitle = "busi-proc-config-recipient_delete-all-subtitle";
      data = {
        type: type,
        id: this.selectedUsers
      }
    }
    this.deleteModal.open(data);
  }

  submitDelete($event){
    this.deleteModal.close();
    for (let id of $event.id) {
      try {
        this.recipientService.deleteRecipientByStepIdAndRecipientId(this.stepId, id).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            if ($event.type === "multi-recipients") this.toast.success(this.translate.instant('busi-proc-config-recipient_delete-all-success'));
            else this.toast.success(this.translate.instant('busi-proc-config-recipient_delete-success'));
            this.loadData(this.searchKey, this.stepId);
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
  }

  openCreateModal(){
    this.createModal.open(this.stepId);
  }

  submitCreate($event){
    this.createModal.close();
    this.stepId = $event.stepId; 
    for (let user of $event.selectionUsers) {
      let data = {
        busiProcStep: {
          id: this.stepId
        },
        recipient: {
          id: user.id
        }
      } as ActionRecipientModel;
      try {
        this.recipientService.createRecipient(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant('busi-proc-config-recipient_create-success'));
            this.loadData(this.searchKey, this.stepId);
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
  }

}

import { Component, OnInit, Input, SimpleChanges, ViewChild } from '@angular/core';
import { RecipientService } from '../shared/services/recipient.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActionRecipientModel, RecipientModel } from '../shared/models/recipient.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { UsersModel } from '../../shared/models/user.model';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'bpc-recipient',
  templateUrl: './recipient.component.html',
  styleUrls: ['./recipient.component.scss']
})
export class RecipientComponent implements OnInit {
  @Input() stepId: string;
  showingData: RecipientModel[] = [];
  selectedRecipient: string[] = [];
  searchKey: string = "";
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //user
  isCheckAll: boolean = false;
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  
  constructor(private recipientService: RecipientService, private router: Router, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {   
    this.stepId = changes.stepId.currentValue;  
    if (this.stepId) this.loadData(this.searchKey, this.stepId);
  }

  loadData(searchKey: string, stepId: string){
    try {
      this.recipientService.getListRecipients(searchKey, stepId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result);
          this.showingData = result.data as RecipientModel[];
        } else {
          this.toast.error(result.message);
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
      this.selectedRecipient = [];
      for (let recipient of this.showingData){
        this.selectedRecipient.push(recipient.recipient.id);
      }
    } else {
      this.selectedRecipient = [];
    }
  }

  onCheck(recipient: RecipientModel, isChecked: boolean){
    if (isChecked) {
      this.selectedRecipient = Basic.pushData(this.selectedRecipient, recipient.recipient.id);
    } else {
      this.selectedRecipient = Basic.removeData(this.selectedRecipient, recipient.recipient.id);
    }

    if (this.selectedRecipient.length === this.showingData.length) this.isCheckAll = true;
    else this.isCheckAll = false;
  }

  checkBox(user: UsersModel){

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
        id: this.selectedRecipient
      }
    }
    this.deleteModal.open(data);
  }

  submitDelete($event){
    console.log($event)
  }

  openCreateModal(){

  }

}

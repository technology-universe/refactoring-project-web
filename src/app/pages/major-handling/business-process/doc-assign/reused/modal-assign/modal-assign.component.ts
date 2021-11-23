import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CacheAll } from '@app/core/lib/cache';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { BPService } from '@app/pages/major-handling/shared/services/bp.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Router } from '@angular/router';
import { BaseStepModel } from '../model/model';

@Component({
  selector: 'modal-assign',
  templateUrl: './modal-assign.component.html',
  styleUrls: ['./modal-assign.component.scss']
})
export class ModalAssignComponent implements OnInit {
  moverName: string;
  dateAssign: Date;
  baseStep: BaseStepModel[] = [];
  title: string = "";
  baseStepCode: string;
  selectProcessing: string;
  isDisabledProcess:boolean =false;
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;



  @ViewChild('ModalAssign') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionType: string;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private bpService: BPService,
    public authService: AuthService,
    private routerService: Router,


  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';

  }

  ngOnInit(): void {
    this.checkUrl();
    this.getUsername();
    this.getListBaseStep();
  }
  checkUrl() {
    let url = this.routerService.url;
    url = url.replace('/major-handling/', "");
    url = url.replace('-', "_");

    let arr = url.split('?');

    this.baseStepCode = arr[0].toUpperCase();
    // console.log(this.baseStepCode)
  }
  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

      this.moverName = userDetail.firstName + ' ' + userDetail.lastName;

      var todayDate = new Date();
      this.dateAssign = todayDate;
    } else {
      // this.userLastname = "T";
      // this.userFirstname = "H";
    }
  }

  getListBaseStep() {
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result.data)
          this.baseStep = result.data;
          for (let step of result.data) {
            // debugger
            if (step.code === this.baseStepCode) {
              let seqNum = step.seqNum + 1;
              let filteProcess = this.baseStep.filter(item =>  item.seqNum === seqNum )
              if(filteProcess.length>0){
                this.selectProcessing = filteProcess[0].code;
              }
            }
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }




  open(type, name) {
    // this.actionFormGroup.reset();
    // debugger
    if (type == 'Return') {
      this.title = 'document_return';
      this.isDisabledProcess =true;
      this.getListBaseStep();
    }
    if (type == 'Assign') {
      this.title = 'document_assign';
      this.selectProcessing = "";
      this.isDisabledProcess =false;
    }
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
  clickAssign() {
    let date = this.dateAssign.toISOString().slice(0, 10);
    // console.log(date);
    this.modalReference.close();

  }

}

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
import { ActivatedRoute, Router } from '@angular/router';
import { BaseStepModel } from '../../business-process/doc-assign/reused/model/model';
import { DocumentService } from '../../shared/services/document.service';
import { Assign, Assignee } from '../../shared/models/document.model';
import { formatDate } from '@angular/common';

@Component({
  selector: 'modal-assign',
  templateUrl: './modal-assign.component.html',
  styleUrls: ['./modal-assign.component.scss']
})
export class ModalAssignComponent implements OnInit {
  moverName: string;
  dateAssign: string;
  note: string = '';
  // baseStep: BaseStepModel[] = [];
  title: string = "";
  listAssignee: Assignee[] = [];
  // baseStepCode: string;
  selectAssignee: Assignee;
  assigneeId: string = '';
  documentId: string;
  nextProcStepLinkId: string;
  // isDisabledProcess:boolean =false;
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;


  // @ViewChild(selectbox)
  @ViewChild('ModalAssign') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionType: string;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private documentService: DocumentService,

    // private bpService: BPService,
    public authService: AuthService,
    // private routerService: Router,
    // private activatedRoute: ActivatedRoute

  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {

    this.getUsername();
    this.getAssignee();
    // this.getListBaseStep();
    // this.checkUrl();

  }
  getAssignee() {
    // debugger
    try {
      this.documentService.getListAssignee().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result.data)
          this.listAssignee = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      },
        error => {
          if (error.statusText && error.statusText == "Unknown Error") {
            this.toast.error(this.translate.instant("globle_system_error"))
          }
          else this.toast.error(error.statusText);

        })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  onChangeAssignee(event) {
    this.assigneeId = event.id;
    // console.log(this.assigneeId)
  }
  // checkUrl() {
  //   let url = this.routerService.parseUrl(this.routerService.url);
  //   url.queryParams = {}; 
  //   let arrData = url.toString();

  //   arrData = arrData.replace('/major-handling/', "");
  //   arrData = arrData.replace('-', "_");

  //   let arr = arrData.split('/');

  //   this.baseStepCode = arr[0].toUpperCase();
  // }
  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

      this.moverName = userDetail.firstName + ' ' + userDetail.lastName;
      this.dateAssign = formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en');

    } else {
    }
  }
  isDisabled() {
    if (this.assigneeId == '') {
      return true
    }
    return false
  }
  // getListBaseStep() {
  //   try {
  //     this.bpService.listBaseSteps("").subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         // console.log(result.data)
  //         this.baseStep = result.data;
  //         this.checkStep();

  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       if(error.statusText && error.statusText =="Unknown Error"){
  //         this.toast.error(this.translate.instant("globle_system_error"))
  //       }
  //       else this.toast.error(error.statusText);

  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }
  // checkStep(){
  //   for (let step of this.baseStep) {
  //     if (step.code === this.baseStepCode) {
  //       let seqNum = step.seqNum + 1;
  //       let filteProcess = this.baseStep.filter(item =>  item.seqNum === seqNum )
  //       if(filteProcess.length>0){
  //         this.selectProcessing = filteProcess[0].code;
  //       }
  //     }
  //   }
  // }



  open(name, docID, item) {
    // debugger
    this.title = name;
    this.documentId = docID;
    this.nextProcStepLinkId = item.id;
    this.note = "";
    // this.actionFormGroup.reset();
    // debugger

    // code cu
    // if (type == 'Return') {
    //   this.title = 'document_return';
    //   this.selectProcessing = "";
    //   this.isDisabledProcess =false;

    // }
    // if (type == 'Assign') {
    //   this.title = 'document_assign';
    //   this.checkStep();
    //   this.isDisabledProcess =true;
    // }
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
    let data: Assign = {
      assignDocs: [
        {
          documentId: this.documentId,
          nextProcStepLinkId: this.nextProcStepLinkId,
        }
      ],
      assigneeId: this.assigneeId,
      assignedAt: this.dateAssign,
      assignedNote: this.note,
    }
    this.onClick.emit(data);
  }

}

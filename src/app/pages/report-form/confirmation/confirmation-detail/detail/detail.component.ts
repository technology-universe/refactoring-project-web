import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, ShapeModel, MapClickedModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
@Component({
  selector: 'app-detail-confirmreport',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {

  @Input() centerPage: boolean;
  @Input() size: string;

  showData:any;
  header:any[] = [];
  statusUI:any;
  censorshipStatusSub:string = 'CensorshipStatus';
  statusSub:string = 'Status';
  @ViewChild('actionModal') modal: any;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;
  dateFormat:string[] = ["statusupdat", "updatedat", "createdat", "certexpdate", "certissueddate", "certexpdate", "certissueddate", "time", "endingdate", "startingdate", "startingdate"]
  constructor(
    private modalService: NgbModal,
    private translate: TranslateService,
    private authService: AuthService,) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  open(post:any, header:any) {
    this.showData = post;
    this.header = header;
    this.openModal();
  }

  openModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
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

  returnData(code:string){
    let fcode = Basic.lowercaseFirstLetter(code);
    if(fcode.toLowerCase() != 'status' && fcode.toLowerCase() != 'censorshipstatus'){
      let obj = this.showData[fcode] ? this.showData[fcode] : '';
      if (obj instanceof Object) {
        return obj.name;
      }
      if(this.dateFormat.some(a=> a == code.toLowerCase() && obj)){
        return this.formatDate(obj);
      }
      return obj;
    }else{
      this.statusUI = JSON.parse(this.showData[fcode].styleUI);
      return this.showData[fcode] ? this.showData[fcode] : '';
    }
  }
  
  formatDate(date: string){
    return Basic.formatDateTime(date);
  }
}

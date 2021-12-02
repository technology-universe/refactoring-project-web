import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { admstrProcedCriteria, AppraisalResult, Criteria } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'appraisal',
  templateUrl: './appraisal.component.html',
  styleUrls: ['./appraisal.component.scss']
})
export class AppraisalComponent implements OnInit {

  @ViewChild('appraisal') appraisal: any;
  @Output() submit = new EventEmitter<any>();
  cri: any;
  resultAppraisal: AppraisalResult[] = [];
  selectResultAppraisal: string = '';
  closeResult: string;
  modalReference: NgbModalRef;
  content: string = "";
  idAppraisal: string = '';
  validText: boolean = false;
  @Input() size: string;
  actionType: string;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private documentService: DocumentService,
    private authService: AuthService
  ) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.getListAppraisalResult()

  }
  getListAppraisalResult() {
    try {
      this.documentService.getListAppraisalResult().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.resultAppraisal = result.data;
          // console.log(result);
          // this.toast.success(result.message);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onChangeResult(e) {
    // console.log(e)
    this.selectResultAppraisal = e.target.value;
    console.log(this.selectResultAppraisal)
  }
  onModelChangeForm(e) {
    // debugger
    let pattern = new RegExp(/^[0-9a-zA-Z_ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂẾưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ&\s;,.\/\-_'\()]+$/);
    if (e != "") {
      let valid = pattern.test(e);
      if (!valid) {
        this.validText = true;
        return
      }
    }
  }
  clickLink() {
    debugger
    let pattern = new RegExp(/^[0-9a-zA-Z_ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂẾưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ&\s;,.\/\-_'\()]+$/);
    if (this.content != "") {
      let valid = pattern.test(this.content);
      if (!valid) {
        this.validText = true;
        return
      }
    }
    let data = {
      body: {
        result: { code: this.selectResultAppraisal },
        content: this.content,
        criteria: { id: this.cri?.id }
      },
      id: this.idAppraisal
    }
    this.submit.emit(data)
  }

  open(data: admstrProcedCriteria) {
    // debugger
    if (data.mapDoc != null) {
      this.content = data.mapDoc.note;
      this.selectResultAppraisal = data.mapDoc.result.code;
      this.cri = data.mapDoc.criteria;
      this.idAppraisal = data.mapDoc.id
    }
    else {
      this.content = "";
      this.idAppraisal = '';
      this.selectResultAppraisal = "";
      this.cri = data.criteria;
    }
    // console.log(data)



    this.modalReference = this.modalService.open(this.appraisal, {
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
  isDisabled() {
    if (this.selectResultAppraisal == '') {
      return true;
    }
    return false
  }

}

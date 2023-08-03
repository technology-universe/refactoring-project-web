import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { fileUpload } from '../../share/modal/model';
import { ServiceDigitizedRecordsService } from '../../share/service/service-digitized-records.service';

@Component({
  selector: 'modal-change-url',
  templateUrl: './modal-change-url.component.html',
  styleUrls: ['./modal-change-url.component.scss']
})
export class ModalChangeUrlComponent implements OnInit {

  @ViewChild('modalLicense') modalLicense: any;
  @Output() submit= new EventEmitter<string>()
  @Output() onUploadFile = new EventEmitter<object>()
  @Input() size: string;
  code = 'PBOldDocFile';
  fileUpload: any;
  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  file: fileUpload;
  isDisabledSubmitImport: boolean = true;
  extension:string;
  modalTitle:string;
  title:string;
  subTitle:string;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private service: ServiceDigitizedRecordsService,
    private authService: AuthService,
  ) {
    if (!this.size) this.size = 'md'; 
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit() {
    this.code = 'PBOldDocFile';
    this.getExtension();
  }

  getExtension(){
    this.service.getExtension(this.code).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let find = result.data.find(d=>d.code.toLowerCase() == this.code.toLowerCase())
        this.extension = find.fileExtensions;;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  clickLink() {
    this.upload();
  }

  open(modalTitle,title,subTitle) {
    this.modalTitle = modalTitle;
    this.title=title;
    this.subTitle=subTitle
    this.modalReference = this.modalService.open(this.modalLicense, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.isDisabledSubmitImport = true;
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
    this.isDisabledSubmitImport = true;
    this.modalReference.close();
  }


  upload() {
    this.service.uploadFile(this.fileUpload).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.file = result.data[0];
        this.submit.emit(this.file.downloadFileURI);
        this.onUploadFile.emit(this.file);
        this.modalReference.close();

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }


  onFileSelected($event) {
    if (this.fileUpload) this.fileUpload = null;
    // if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || this.fileUpload.type ==='application/pdf') {
    //   this.isDisabledSubmitImport = false;
    // }
    if(this.extension.includes($event.target.files[0].name.split('.').pop())){
      this.isDisabledSubmitImport = false;
    }
    else {
      this.toast.error(this.translate.instant("digitized-records-import_invalid_file").replace('{extension}',this.extension));
      this.isDisabledSubmitImport = true;
    }
    this.fileUpload = $event.target.files[0];
    var fileName = this.fileUpload.name;
    var nextSibling = $event.target.nextElementSibling;
    nextSibling.innerText = fileName;
  }
}

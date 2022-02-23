import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { fileUpload } from '../../shared/models/certificate.model';
import { CertificateExampleService } from '../../shared/services/certificate-example.service';

@Component({
  selector: 'app-model-import-excel',
  templateUrl: './model-import-excel.component.html',
  styleUrls: ['./model-import-excel.component.scss']
})
export class ModelImportExcelComponent implements OnInit {

  @ViewChild('modalLicense') modalLicense: any;
  @Output() submit= new EventEmitter<string>()
  @Input() size: string;
  fileUpload: any;
  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  file:fileUpload;
  isDisabledSubmitImport: boolean = true;

  modalTitle:string;
  title:string;
  subTitle:string;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private service: CertificateExampleService,
    private authService: AuthService,
  ) {
    if (!this.size) this.size = 'md'; 
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit() {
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
    // try {
    //   this.service.uploadFile(this.fileUpload).subscribe(rs => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.file = result.data[0];
    //       this.submit.emit(this.file.downloadFileURI);
    //       this.modalReference.close();

    //     } else {
    //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //     }
    //   }, error => {
    //     this.toast.error(error.message);
    //   })
    // } catch (error) {
    //   this.toast.error(error.statusText);
    // }
  }


  onFileSelected($event) {

    if (this.fileUpload) this.fileUpload = null;

    this.fileUpload = $event.target.files[0];
    if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ) {
      this.isDisabledSubmitImport = false;
      var fileName = this.fileUpload.name;
      var nextSibling = $event.target.nextElementSibling;
      nextSibling.innerText = fileName;
    }
    else {
      this.toast.error(this.translate.instant("certificate-sample-import_invalid_file"));
      this.isDisabledSubmitImport = true;
    }



  }
}

import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { fileAttach } from '@app/pages/major-handling/shared/models/document.model';
import { CertificateModel } from '@app/pages/major-handling/shared/models/certificate.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { CertificateService } from '@app/pages/major-handling/shared/services/certificate.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { saveAs } from 'file-saver';

@Component({
  selector: 'modal-license',
  templateUrl: './modal-license.component.html',
  styleUrls: ['./modal-license.component.scss']
})
export class ModalLicenseComponent implements OnInit {
  @ViewChild('modalLicense') modalLicense: any;

  inputFile: any;
  @Input() size: string;
  isLoading: boolean = false;
  fileUpload: any;
  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  admstrProcedId: string;
  code: string;
  name: string;
  nameDocx: string;
  ObjClassCode: string;
  ObjClasSubCode: string;
  isDisabledSubmitImport: boolean = true;
  srcUrl: string;
  title: string;
  isShow: boolean = false;
  currentCertificate: CertificateModel = new CertificateModel;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private documentService: DocumentService,
    private authService: AuthService,
    private certService: CertificateService
  ) {
    if (!this.size) this.size = 'lg';
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit() {
  }

  clickLink() {
    this.modalReference.close();
  }

  open(type, data) {

    if (type == 'LICENSE') {
      this.isShow = true;
      this.title = 'document-license';
      this.admstrProcedId = data?.admstrProced?.id;
      this.ObjClassCode = data?.admstrProced?.objClassCodeITD;
      this.ObjClasSubCode = data?.admstrProced?.objClassSubCodeITD;
      this.nameDocx = data?.admstrProced.name;
      this.code = data?.businessCode;
      this.name = data?.orgName;
      this.getFileToView();
    }
    if (type == 'ATTACH') {
      this.isShow = false;
      let fileAttach: fileAttach = data;
      this.title = fileAttach.document.name;
      this.nameDocx = fileAttach.document.name;
      this.srcUrl = fileAttach.fileURL;
    }


    this.modalReference = this.modalService.open(this.modalLicense, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.isDisabledSubmitImport = true;
      this.deleteTempFile();

      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.deleteTempFile();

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
    this.deleteTempFile();
  }

  deleteTempFile() {
    try {
      this.certService.deleteCertificateFileAfterView(this.currentCertificate.fileURL).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code != 0) {
          console.error(result.message);
        }
      }, error => {
        console.error(error.statusText);
      })
    } catch (error) {
      console.error(error.statusText);
    }
  }

  getFileToView() {
    try {
      this.certService.getCertificateFileToView(this.admstrProcedId, this.code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.isLoading = true;
          this.currentCertificate = result.data
          if (this.currentCertificate.fileURL) this.srcUrl = this.certService.viewCertificates(this.currentCertificate.fileURL);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  // getListCerts() {
  //   try {
  //     this.certService.getListCertificates().subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         if (result.data[0]) this.currentCertificate = result.data[3];
  //         if (this.currentCertificate.fileURL) this.srcUrl = this.certService.viewCertificates(this.currentCertificate.fileURL);
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.message);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

  download() {
    saveAs(this.srcUrl, this.nameDocx);
  }

  upload() {
    const formData = new FormData();
    formData.append('file', this.fileUpload);
    formData.append('code', this.code);
    formData.append('name', this.name);
    formData.append('admstrProcedId', this.admstrProcedId);
    formData.append('objClassCode', this.ObjClassCode);
    formData.append('objClasSubCode', this.ObjClasSubCode);
    formData.append('decription', "");

    try {
      this.documentService.upLoadLicense(formData).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  contentLoaded() {
    this.isLoading = false;
  }

  onFileSelected($event) {

    if (this.fileUpload) this.fileUpload = null;

    this.fileUpload = $event.target.files[0];
    if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") this.isDisabledSubmitImport = false;
    else {
      this.toast.error(this.translate.instant("editor-widget-import_invalid_file"));
      this.isDisabledSubmitImport = true;
    }

    var fileName = this.fileUpload.name;
    var nextSibling = $event.target.nextElementSibling;
    nextSibling.innerText = fileName;

  }
}

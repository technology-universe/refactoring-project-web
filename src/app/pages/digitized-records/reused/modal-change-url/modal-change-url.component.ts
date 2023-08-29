import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { FileType, FileUpload } from '../../share/modal/model';
import { ServiceDigitizedRecordsService } from '../../share/service/service-digitized-records.service';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
@Component({
  selector: 'modal-change-url',
  templateUrl: './modal-change-url.component.html',
  styleUrls: ['./modal-change-url.component.scss']
})
export class ModalChangeUrlComponent implements OnInit {

  @ViewChild('modalLicense') modalLicense: any;
  // @Output() submit= new EventEmitter<string>()
  @Output() onUploadFile = new EventEmitter<File>()
  @Input() size: string;
  code = 'PBOldDocFile';
  fileUpload: any;
  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  file: FileUpload;
  isDisabledSubmitImport: boolean = true;
  modalTitle:string;
  title:string;
  subTitle:string;
  fileType: FileType;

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
        this.fileType = result.data.find(d=>d?.code?.toLowerCase() == this?.code?.toLowerCase());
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
    // this.service.uploadFile(this.fileUpload).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.file = result.data[0];
    //     this.submit.emit(this.file.downloadFileURI);
    //     this.onUploadFile.emit(this.file);
    //     this.modalReference.close();

    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
    this.onUploadFile.emit(this.fileUpload);
    this.modalReference.close();
  }


  onFileSelected($event) {
    this.isDisabledSubmitImport = true;
    if (this.fileUpload) this.fileUpload = null;
    // if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || this.fileUpload.type ==='application/pdf') {
    //   this.isDisabledSubmitImport = false;
    // }

    const file = $event.target.files[0];
    const nextSibling = $event?.target?.nextElementSibling;
    const defaultTitle = this.translate.instant('global_records-choosing-file');
    if (nextSibling) nextSibling.innerText = file?.name ?? defaultTitle;
    if (!file) return;

    const extension = this.fileType.fileExtensions;
    const uploadSize = Number(this.fileType.uploadSize);

    // Check File extension
    const fileExtension = file?.name?.split('.')?.pop();
    if(!extension.includes(fileExtension?.toLowerCase())){
      this.toast.error(this.translate.instant("digitized-records-import_invalid_file").replace('{extension}', extension));
      return;
    }

    // Check File size
    if (!isNaN(uploadSize) && (file?.size / 1024) > uploadSize) {
      this.toast.error(this.translate.instant("digitized-records-import_invalid_file_size").replace('{uploadSize}', uploadSize));
      return;
    }

    this.fileUpload = file;
    this.isDisabledSubmitImport = false;
  }
}

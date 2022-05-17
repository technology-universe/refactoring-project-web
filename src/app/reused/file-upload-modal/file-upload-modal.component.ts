import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PlanService } from '@app/pages/inspection/shared/services/plan.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { FilesUploadModel } from '../shared/models/reused.model';
import { ViewAttachFileModalComponent } from '../view-attach-file-modal/view-attach-file-modal.component';

@Component({ 
  selector: 'file-upload-modal',
  templateUrl: './file-upload-modal.component.html',
  styleUrls: ['./file-upload-modal.component.scss']
})
export class FileUploadModalComponent implements OnInit {
  // TODO i18ndev
  @ViewChild('multiUploadFileModal') modalLicense: any;
  @ViewChild(ViewAttachFileModalComponent) _viewAttachFileModal: ViewAttachFileModalComponent;
  @Output() submit = new EventEmitter<any>()
  @Input() size: string;
  @Input() fileType: string = "";
  @Input() fileData: FilesUploadModel[] = [];

  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  isDisabledSubmitImport: boolean = false;

  modalTitle:string;
  title:string;
  subTitle:string;
  uploadElement: any;

  // imageTypes: string[] = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
  // videoTypes: string[] = ["video/mp4", "video/webm"];
  officeTypes: string[] = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ];
  acceptFilesInput: string;
  allowedFileList: string[] = [];
  filesUpload: any[] = [];
  fileUploaded: FilesUploadModel[] = [];

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private planService: PlanService,
    private authService: AuthService,
  ) {
    if (!this.size) this.size = 'md'; 
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.allowedFileList = this.officeTypes;
    this.acceptFilesInput = this.allowedFileList.toString();
  }

  clickLink() {
    console.log("---> clickLink")
    console.log("filesUpload", this.filesUpload)
    console.log("fileUploaded", this.fileUploaded)

    //----
    for (let item of this.filesUpload) {
      if (!this.allowedFileList.includes(item.type)) {
        this.toast.error(`Tập tin ${item.name} chưa đúng định dạng.`);
        return;
      }
    }

    //----
    if (this.filesUpload.length === 0) {
      this.submit.emit(this.fileUploaded);
      this.modalReference.close();
      return;
    }

    //----
    this.isDisabledSubmitImport = true;
    this.planService.uploadFile(this.filesUpload, this.fileType).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.fileUploaded = this.fileUploaded.filter((item) => item.downloadFileURI !== null);
        this.fileUploaded = this.fileUploaded.concat(result.data);
        console.log("clickLink", this.fileUploaded)
        this.submit.emit(this.fileUploaded);
        this.modalReference.close();

        this.toast.success(`${this.fileUploaded.length} tập tin tải lên thành công.`);
        this.isDisabledSubmitImport = false;

      } else if (!this.authService.checkInvalidResponse(result)) {

        this.toast.error(result.message);
        this.isDisabledSubmitImport = false;
      }
    }, error => {
      this.toast.error(error.message);
      this.isDisabledSubmitImport = false;
    })
  }

  open(modalTitle, title, subTitle) {
    this.modalTitle = modalTitle;
    this.title = title;
    this.subTitle = subTitle
    this.modalReference = this.modalService.open(this.modalLicense, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.resetAttrValueUpload();
    if (this.fileData.length > 0) {
      this.fileUploaded = [...this.fileData];
      this.filesUpload = [];
    }
    console.log("---> open")
    console.log("upload", this.filesUpload);
    console.log("fileUploaded", this.fileUploaded);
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

  refresh() {
    this.filesUpload = [];
    this.fileUploaded = [];
    this.resetAttrValueUpload();
    console.log("---> refresh")
    console.log("upload", this.filesUpload);
    console.log("fileUploaded", this.fileUploaded);
  }

  close() {
    this.filesUpload = [];
    this.fileUploaded = [];
    this.modalReference.close();
    console.log("---> close")
    console.log("upload", this.filesUpload);
    console.log("fileUploaded", this.fileUploaded);
  }

  deleteFile(fileName: string) {
    this.fileUploaded = this.fileUploaded.filter((item) => item.fileName !== fileName);
    this.filesUpload = this.filesUpload.filter((item => item.name !== fileName));
    console.log("---> deleteFile")
    console.log("upload", this.filesUpload);
    console.log("fileUploaded", this.fileUploaded);
  }

  onFileSelected($event) {
    for (let item of $event.target.files) {
      let fileInfo = {
        downloadFileURI: null,
        fileName: this.randomId() + '_' + item.name.replace(/\s/g, '_'),
        type: item.type,
        name: this.randomId() + '_' + item.name.replace(/\s/g, '_'),
        fileSize: item.size
      } as FilesUploadModel;
      this.fileUploaded.push(fileInfo);
      this.filesUpload.push(new File([item], fileInfo.fileName, { type: fileInfo.type }));
    }
    console.log("---> onFileSelected")
    console.log("upload", this.filesUpload);
    console.log("fileUploaded", this.fileUploaded);
    this.resetAttrValueUpload();
  }

  resetAttrValueUpload() {
    let inputElement = document.getElementById("fileInputMulti") as HTMLInputElement;
    inputElement.value = "";
  }

  // generate unique id
  randomId(): string {
    const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
    return uint32.toString(16);
  }

  openDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }
}

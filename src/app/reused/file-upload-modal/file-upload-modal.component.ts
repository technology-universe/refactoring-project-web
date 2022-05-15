import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PlanService } from '@app/pages/inspection/shared/services/plan.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
// import { filesUpload } from '../../share/modal/model';

@Component({ 
  selector: 'file-upload-modal',
  templateUrl: './file-upload-modal.component.html',
  styleUrls: ['./file-upload-modal.component.scss']
})
export class FileUploadModalComponent implements OnInit {

  @ViewChild('multiUploadFileModal') modalLicense: any;
  @Output() submit= new EventEmitter<string>()
  @Input() size: string;

  filesUpload: any[] = [];
  fileType: string = "OBJIMAGES";

  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  file: any;
  isDisabledSubmitImport: boolean = true;

  modalTitle:string;
  title:string;
  subTitle:string;
  uploadElement: any;

  imageTypes: string[] = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
  videoTypes: string[] = ["video/mp4", "video/webm"];
  officeTypes: string[] = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ];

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

  ngOnInit() {
    let acceptFilesArray = [...this.imageTypes, ...this.videoTypes, ...this.officeTypes];
    let acceptFilesString = acceptFilesArray.toString();
    document.getElementById("fileInputMulti").setAttribute("accept", acceptFilesString);
  }

  // ngAfterViewInit(): void {
  //   let acceptFilesArray = [...this.imageTypes, ...this.videoTypes, ...this.officeTypes];
  //   let acceptFilesString = acceptFilesArray.toString();
  //   document.getElementById("fileInputMulti").setAttribute("accept", acceptFilesString);
  // }

  clickLink() {
    this.planService.uploadFile(this.filesUpload, this.fileType).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.file = result.data[0];
        console.log(this.file);
        this.submit.emit(this.file.downloadFileURI);
        this.modalReference.close();

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  open(modalTitle, title, subTitle) {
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
    this.showNumberOfFiles();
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
    this.isDisabledSubmitImport = true;
    this.showNumberOfFiles();
    // this.modalReference.close();
  }

  close() {
    // this.isDisabledSubmitImport = true;
    this.modalReference.close();
  }

  onFileSelected($event) {
    if (this.filesUpload) this.filesUpload = [];
    this.filesUpload = $event.target.files;

    for (let item of this.filesUpload) {
      if (item.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || item.type ==='application/vnd.ms-excel') {
        this.isDisabledSubmitImport = false;
      }
      else {
        // this.toast.error(this.translate.instant("digitized-records-import_invalid_file"));
        this.toast.error(`Tập tin ${item.name} chưa đúng định dạng Excel.`);
        this.isDisabledSubmitImport = true;
        break;
      }
    }
    this.showNumberOfFiles();
  }

  showNumberOfFiles() {
    let uploadElement = document.getElementById("fileInputMultiLabel");
    if (this.filesUpload.length > 0) {
      uploadElement.innerText = this.filesUpload.length + " tập tin được chọn.";
    } else {
      uploadElement.innerText = "0 tập tin được chọn.";
    }
  }
}

import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CacheAll } from '@core/lib/cache';
import { UserService } from '../../pages/user/shared/services/user.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Basic } from '@core/lib/basic';
import { FileSizeType } from '@app/shared/enums/file-size-type.enum';
import { AuthService } from '@core/services/auth/auth.service';
import { FileUploadService } from '@app/pages/zoning-management-ol/shared/services/file-upload.service';
import { FileType } from '@app/reused/shared/models/reused.model';
import { CookieService } from 'ngx-cookie-service';
@Component({
  selector: 'app-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss']
})
export class FileUploadComponent implements OnInit {

  @Output() onClick = new EventEmitter<File>();
  @Input() centerPage:boolean;
  @Input() size: string;
  @Input() fileTypeCode: string;
  @ViewChild('uploadFileModal') modal: any;
  
  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;
  isDisabled: boolean = true;
  fileUpload: any;
  fileType: FileType;
  token: string
  imgUrl: string | ArrayBuffer;

  constructor(
    public authService: AuthService, 
    private modalService: NgbModal, 
    public fileUploadService: FileUploadService, 
    public toast: ToastrService, 
    public translate: TranslateService,
    private _cookieService: CookieService) { }

  ngOnInit(): void {
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  getExtension(){
    if(this.fileTypeCode){
      this.fileUploadService.getExtension(this.fileTypeCode).subscribe(rs=>{
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.fileType = result.data.find(d => d?.code?.toLowerCase() == this?.fileTypeCode?.toLowerCase());
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }else{
      this.fileType = null;
    }
    
  }
  onFileSelected($event){
    this.isDisabled = true;
    let file = $event.target.files[0] as File;
    //check if upload file
    if (file) this.fileUpload = null;
    else if (!file && this.fileUpload) file = this.fileUpload;
    //check file exist
    if (file) {
      let type = file.type;
      let size = file.size;
      //rename input
      let fileName = Basic.removeAllSpaces(file.name);
      let nextSibling = $event.target.nextElementSibling;
          nextSibling.innerText = fileName;
      //check file extension + size
      const fileExtension = file?.name?.split('.')?.pop();
      const uploadSize = Number(this.fileType.uploadSize);
      if(!this.fileType.fileExtensions.toLowerCase().includes(fileExtension.toLowerCase())){
        this.toast.error(this.translate.instant("file-upload-invalid_type").replace("{extension}",this.fileType.fileExtensions));
        return;
      }
      // Check File size
      if (!isNaN(uploadSize) && (file?.size / 1024) > uploadSize) {
        this.toast.error(this.translate.instant("file-upload-invalid_size").replace('{uploadSize}', uploadSize));
        return;
      }

      this.isDisabled = false;
      //convert new file
      let blob = file.slice(0, size, type);
      this.fileUpload = new File([blob], fileName, { type: type });
    }
  }

  clickLink(){
    this.onClick.emit(this.fileUpload);
  }

  open() {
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
    this.imgUrl = "";
    this.isDisabled = true;
    this.getExtension();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

}

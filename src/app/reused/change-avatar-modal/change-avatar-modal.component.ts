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
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'change-avatar-modal',
  templateUrl: './change-avatar-modal.component.html',
  styleUrls: ['./change-avatar-modal.component.scss']
})
export class ChangeAvatarModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @Input() centerPage:boolean;
  @Input() size: string;
  @Input() title: string;
  
  @ViewChild('changeAvtModal') modal: any;
  
  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;
  isDisabled: boolean = true;
  fileUpload: any;
  token: string
  imgUrl: string | ArrayBuffer;

  constructor(public authService: AuthService, private modalService: NgbModal, public userService: UserService, public toast: ToastrService, public translate: TranslateService, private _cookieService: CookieService) { 
    this.title = this.title ?? this.translate.instant("user-change_avatar-title");
  }

  ngOnInit(): void {
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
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
      let sizeInMB = Basic.formatFileSize(size, FileSizeType.mb);
      if (type === "image/gif" || type === "image/png" || type === "image/jpeg") {
        if (sizeInMB <= 15) {
          this.isDisabled = false;
          //convert new file
          let blob = file.slice(0, size, type); 
          this.fileUpload = new File([blob], fileName, {type: type});
          //review avatar
          const reader = new FileReader();
          reader.onload = e => this.imgUrl = reader.result;
          reader.readAsDataURL(this.fileUpload);
        }
        else this.toast.error(this.translate.instant("user-upload_avatar-invalid_size"));
      }
      else this.toast.error(this.translate.instant("user-upload_avatar-invalid_format"));
    }
  }

  clickLink(){
    this.userService.uploadAvatar(this.fileUpload).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let avtUrl = result.data[0].downloadFileURI;
        this.onClick.emit(avtUrl);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
      this.onClick.emit(null);
    })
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

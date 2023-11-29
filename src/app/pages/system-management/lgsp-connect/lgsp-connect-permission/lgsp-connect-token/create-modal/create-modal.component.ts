import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UserService } from '../../../../shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { RoleModel } from "@shared/models/auth.model";
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UsersModel } from '../../../../shared/models/user.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { NavigationEnd, Router } from '@angular/router';
import { LgspService } from '@app/pages/system-management/shared/services/lgsp.service';

@Component({
  selector: 'app-create-modal',
  templateUrl: './create-modal.component.html',
  styleUrls: ['./create-modal.component.scss']
})
export class CreateModalComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @ViewChild('createTokenModal') modal: any;

  lgspId: string = "";
  tokenId: string = "";
  modalTitle: string = "";
  isCreateModal: boolean;

  //form
  actionFormGroup: FormGroup;
  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  constructor(public authService: AuthService, 
    private modalService: NgbModal, 
    public toast: ToastrService, 
    private routerService: Router,
    public translate: TranslateService,
    private lgspService: LgspService) { }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({   
      startDate: new FormControl(this.getCurrentDate(), [Validators.required]),
      expiredDate: new FormControl('', [Validators.required]),
      note: new FormControl('', []),
      status: new FormControl('',[Validators.required]),
    });
  }

  getCurrentDate() {
    return new Date().toISOString().split('T')[0];
  }

  get startDate() {
    return this.actionFormGroup.get('startDate');
  }
  get expiredDate() {
    return this.actionFormGroup.get('expiredDate');
  }
  get note() {
    return this.actionFormGroup.get('note');
  }
  get status() {
    return this.actionFormGroup.get('status');
  }

  open(isCreateModal, lgspId, tokenId) {
    this.isCreateModal = isCreateModal;
    this.lgspId = lgspId;
    this.tokenId = tokenId;

    if (!this.isCreateModal) {
      this.modalTitle = "lgsp-token-modal_title_update";
      this.getTokenDetail(this.tokenId);
    } else {
      this.modalTitle = "lgsp-token-modal_title_create";
      this.actionFormGroup.reset({   
        startDate: this.getCurrentDate(),
        expiredDate: '',
        note: '',
        status: ''
      });
    }

    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      size: 'md'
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
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

  getTokenDetail(tokenId: string) {
    this.lgspService.getTokenById(tokenId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let tokenInfo = result.data;
        this.actionFormGroup.setValue({
          startDate: (tokenInfo.startDate) ? tokenInfo.startDate : '',
          expiredDate: (tokenInfo.expiredDate) ? tokenInfo.expiredDate : '',
          note: (tokenInfo.note) ? tokenInfo.note : '',
          status: tokenInfo.status.code == '1' ? '1' : '0'
        });

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  isFormInvalid() {
    if (this.isCreateModal && this.getCurrentDate() > this.actionFormGroup.get("startDate").value) {
      this.toast.error("Chỉ được phép chọn Ngày bắt đầu từ hôm nay trở đi!");
      return true;
    }

    if (this.actionFormGroup.get("startDate").value > this.actionFormGroup.get("expiredDate").value) {
      this.toast.error("Vui lòng chọn Ngày bắt đầu nhỏ hơn Ngày hết hạn!");
      return true;
    }

    if (this.actionFormGroup.invalid) {
      this.toast.error("Vui lòng nhập đầy đủ thông tin!");
      return true;
    }
    return false;
  }

  clickLink(){
    if (this.isFormInvalid()) {
      return;
    }
    let form = this.actionFormGroup.value;
    let data = {
      thirdParty: {
        id: this.lgspId
      },
      startDate: form.startDate,
      expiredDate: form.expiredDate,
      note: form.note,
      status:{
        code: form.status == '1' ? "1": "0"
      }
    };

    if (this.isCreateModal) {
      this.lgspService.createToken(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data;
          this.onClick.emit(data);
          this.close();
          this.toast.success(this.translate.instant('global_create_success'));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } else {
      this.lgspService.updateToken(this.tokenId, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data;
          this.onClick.emit(data);
          this.close();
          this.toast.success(this.translate.instant('global_edit_success'));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  }
}

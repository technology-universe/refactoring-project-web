import { Component, Injectable, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';

import { IconModel } from '../../shared/models/icon.model';
import { IconService } from '../../shared/services/icon.service';

@Component({
  selector: 'app-icon-create-modal',
  templateUrl: './icon-create-modal.component.html',
  styleUrls: ['./icon-create-modal.component.scss']
})
export class IconCreateModalComponent implements OnInit {

  @ViewChild('modalIcon') private modalContent: TemplateRef<IconCreateModalComponent>;
  @ViewChild(FileUploadComponent) uploadFileModal;
  private modalRef: NgbModalRef
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  iconId: string;

  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  iconDetail: IconModel;

  isShow: boolean;
  showValue: string;

  constructor(private modalService: NgbModal
    , private iconService: IconService

    , public toast: ToastrService
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.showValue = '1';
    this.isShow = true;

    this.resetForm();
  }

  resetForm() {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      description: new FormControl(''),
      path: new FormControl(''),
      show: new FormControl(''),
    });
  }

  open() {
    this.modalRef = this.modalService.open(this.modalContent)
    this.modalRef.result.then()
  }

  close() {
    this.modalRef.close();
    this.passEntry.emit();
  }


  get id() {
    return this.actionFormGroup.get('id');
  }

  get icon() {
    return this.actionFormGroup.get('icon');
  }

  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>await this.iconService.getDetail(this.iconId).toPromise();
      if (result.code == 0) {
        this.iconDetail = result.data;

        this.actionFormGroup.setValue({
          "id": this.iconDetail.id,
          "description": this.iconDetail.description,
          "path": this.iconDetail.path,
          "show": this.iconDetail.show
        });

        this.showValue = this.iconDetail.show
        if (this.showValue == '0') {
          this.isShow = false;
        }
        else {
          this.isShow = true
        }

      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  toggleShow() {
    this.isShow = !this.isShow;
    if (this.isShow == true) {
      this.showValue = '1';
    }
    else {
      this.showValue = '0';
    }
  }

  submit() {
    const form = this.actionFormGroup.value;
    let data = form as IconModel;
    data.show = this.showValue;

    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "description": data.description,
          "path": data.path,
          "show": data.show,
        }

        this.iconService.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));

            this.close();
          } else {
            this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    } else {
      // Cập nhật
      try {
        this.iconService.update(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("update-success"));

            this.close();
          } else {
            this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }

  openUploadFileModal() {
    this.uploadFileModal.open();
  }
  
  submitUploadFile($event) {
    if($event) {
      let a = document.createElement('a');
      a.href = $event;
      let uploadPath = a.href.replace(a.origin, ""); 

      this.actionFormGroup.controls.path.setValue(uploadPath);
    }

    this.uploadFileModal.close();
  }
}

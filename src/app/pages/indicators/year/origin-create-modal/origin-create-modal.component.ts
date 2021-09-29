import { Component, Injectable, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';

import { OriginModel } from '../../shared/models/origin.model';
import { OriginService } from '../../shared/services/origin.service';

@Component({
  selector: 'app-origin-create-modal',
  templateUrl: './origin-create-modal.component.html',
  styleUrls: ['./origin-create-modal.component.scss']
})
export class OriginCreateModalComponent implements OnInit {

  @ViewChild('modalOrigin') private modalContent: TemplateRef<OriginCreateModalComponent>
  private modalRef: NgbModalRef
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  originId: string;

  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  originDetail: OriginModel;

  isShow: boolean;
  showValue: string;
  
  constructor(private modalService: NgbModal
    , private originService: OriginService

    , public toast: ToastrService
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.showValue = '1';
    this.isShow = true;
    
    this.resetForm();
  }

  resetForm(){
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      origin: new FormControl('', [Validators.required]),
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

  get origin() {
    return this.actionFormGroup.get('origin');
  }
  
  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>await this.originService.getDetail(this.originId).toPromise();
      if (result.code == 0) {
        this.originDetail = result.data;

        this.actionFormGroup.setValue({
          "id": this.originDetail.id,
          "origin": this.originDetail.origin,
          "show": this.originDetail.show
        });

        this.showValue = this.originDetail.show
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
    let data = form as OriginModel;
    data.show = this.showValue;
    
    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "origin": data.origin,
          "show": data.show,
        }

        this.originService.create(reqObjectData).subscribe(rs => {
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
        this.originService.update(data).subscribe(rs => {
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
  
}

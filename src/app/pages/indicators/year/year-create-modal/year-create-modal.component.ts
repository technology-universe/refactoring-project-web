import { Component, Injectable, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';

import { YearModel } from '../../shared/models/year.model';
import { YearService } from '../../shared/services/year.service';

@Component({
  selector: 'app-year-create-modal',
  templateUrl: './year-create-modal.component.html',
  styleUrls: ['./year-create-modal.component.scss']
})
export class YearCreateModalComponent implements OnInit {

  @ViewChild('modalYear') private modalContent: TemplateRef<YearCreateModalComponent>
  private modalRef: NgbModalRef
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  yearId: string;

  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  yearDetail: YearModel;

  isShow: boolean;
  showValue: string;
  
  constructor(private modalService: NgbModal
    , private yearService: YearService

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
      year: new FormControl('', [Validators.required]),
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

  get year() {
    return this.actionFormGroup.get('year');
  }
  
  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>await this.yearService.getDetail(this.yearId).toPromise();
      if (result.code == 0) {
        this.yearDetail = result.data;

        this.actionFormGroup.setValue({
          "id": this.yearDetail.id,
          "year": this.yearDetail.year,
          "show": this.yearDetail.show
        });

        this.showValue = this.yearDetail.show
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
    let data = form as YearModel;
    data.show = this.showValue;
    
    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "year": data.year,
          "show": data.show,
        }

        this.yearService.create(reqObjectData).subscribe(rs => {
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
        this.yearService.update(data).subscribe(rs => {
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

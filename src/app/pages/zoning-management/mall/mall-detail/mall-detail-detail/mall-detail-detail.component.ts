import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MallDetailModel } from '@app/pages/zoning-management/shared/models/mall.model';
import { MallDetailService } from '@app/pages/zoning-management/shared/services/mall-detail.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { MallDetailCreateComponent } from '../mall-detail-create/mall-detail-create.component';

@Component({
  selector: 'app-mall-detail-detail',
  templateUrl: './mall-detail-detail.component.html',
  styleUrls: ['./mall-detail-detail.component.scss']
})
export class MallDetailDetailComponent implements OnInit {

  @Input() mallDetailId: string;
  @Input() mallCode: string;
  @Input() typeMall: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(MallDetailCreateComponent) _mallDetailCreateComponent;

  mallDetail = this.service.sample
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: MallDetailService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService) {
  }
  ngOnInit(): void {
  }

  back() {
    this.close();
  }

  open() {
    this.isHidden = false;
    this.getDetail(this.mallDetailId);
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }

  getDetail(id) {
    try {
      this.service.getDetail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.mallDetail = result.data;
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

  edit() {
    this._mallDetailCreateComponent.mallCode = this.mallDetail.mallCode;
    this._mallDetailCreateComponent.typeMall = this.mallDetail.typeDetail.code;
    this._mallDetailCreateComponent.mallId = this.mallDetail.id;
    this._mallDetailCreateComponent.open();
  }

  closeMallDetailCreate() {
    this.getDetail(this._mallDetailCreateComponent.mallId)
    this.typeMall = this.mallDetail.typeDetail.code
  }

  delete() {
    this.title = "zoning-management-mall-det-confirmdelete_title";
    this.subTitle = "zoning-management-mall-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open();
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.mallDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-mall-det-delete-success'));

          this.back()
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

  choseLocation() {
    this.choseLocationIndCltDetCre.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._mallDetailCreateComponent.mallDetId = this.mallDetail.id
    this._mallDetailCreateComponent.unHide();
  }

}

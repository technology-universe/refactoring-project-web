import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LpgDetailModel } from '@app/pages/zoning-management/shared/models/lpg.model';
import { LpgDetailService } from '@app/pages/zoning-management/shared/services/lpg-detail.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { LpgDetailCreateComponent } from '../lpg-detail-create/lpg-detail-create.component';

@Component({
  selector: 'app-lpg-detail-detail',
  templateUrl: './lpg-detail-detail.component.html',
  styleUrls: ['./lpg-detail-detail.component.scss']
})
export class LpgDetailDetailComponent implements OnInit {

  @Input() lpgDetailId: string;
  @Input() lpgCode: string;
  @Input() typeLpg: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(LpgDetailCreateComponent) _lpgDetailCreateComponent;

  lpgDetail = this.service.sample
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: LpgDetailService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService) {
  }
  ngOnInit(): void {
  }

  back() {
    this.close();
  }

  open() {
    this.isHidden = false;
    this.getDetail(this.lpgDetailId);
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
          this.lpgDetail = result.data;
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
    this._lpgDetailCreateComponent.lpgCode = this.lpgDetail.businessLPGCode;
    this._lpgDetailCreateComponent.typeLpg = this.lpgDetail.typeDetail.code;
    this._lpgDetailCreateComponent.lpgDetId = this.lpgDetail.id;
    this._lpgDetailCreateComponent.open();
  }

  closeLpgDetailCreate() {
    this.getDetail(this._lpgDetailCreateComponent.lpgDetId)
    this.typeLpg = this.lpgDetail.typeDetail.code
  }

  delete() {
    this.title = "zoning-management-lpg-det-confirmdelete_title";
    this.subTitle = "zoning-management-lpg-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open();
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.lpgDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-lpg-det-delete-success'));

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
    this._lpgDetailCreateComponent.lpgDetId = this.lpgDetail.id
    this._lpgDetailCreateComponent.unHide();
  }

}

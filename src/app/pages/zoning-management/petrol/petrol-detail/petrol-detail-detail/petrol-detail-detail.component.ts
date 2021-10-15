import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PetrolDetailModel } from '@app/pages/zoning-management/shared/models/petrol.model';
import { PetrolDetailService } from '@app/pages/zoning-management/shared/services/petrol-detail.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { PetrolDetailCreateComponent } from '../petrol-detail-create/petrol-detail-create.component';

@Component({
  selector: 'app-petrol-detail-detail',
  templateUrl: './petrol-detail-detail.component.html',
  styleUrls: ['./petrol-detail-detail.component.scss']
})
export class PetrolDetailDetailComponent implements OnInit {

  @Input() petrolDetailId: string;
  @Input() petrolCode: string;
  @Input() typePetrol: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(PetrolDetailCreateComponent) _petrolDetailCreateComponent;

  petrolDetail = this.service.sample
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: PetrolDetailService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService) {
  }
  ngOnInit(): void {
  }

  back() {
    this.close();
  }

  open() {
    this.isHidden = false;
    this.getDetail(this.petrolDetailId);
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
          this.petrolDetail = result.data;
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
    this._petrolDetailCreateComponent.petrolCode = this.petrolDetail.petrolsCode;
    this._petrolDetailCreateComponent.typePetrol = this.petrolDetail.typeDetail.code;
    this._petrolDetailCreateComponent.petrolDetId = this.petrolDetail.id;
    this._petrolDetailCreateComponent.open();
  }

  closePetrolDetailCreate() {
    this.getDetail(this._petrolDetailCreateComponent.petrolDetId)
    this.typePetrol = this.petrolDetail.typeDetail.code
  }

  delete() {
    this.title = "zoning-management-petrol-det-confirmdelete_title";
    this.subTitle = "zoning-management-petrol-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open();
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.petrolDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-petrol-det-delete-success'));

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
    this._petrolDetailCreateComponent.petrolDetId = this.petrolDetail.id
    this._petrolDetailCreateComponent.unHide();
  }

}

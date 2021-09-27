import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SupermarketDetailService } from '@app/pages/zoning-management/shared/services/supermarket-detail.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { SupermarketDetailCreateComponent } from '../supermarket-detail-create/supermarket-detail-create.component';

@Component({
  selector: 'app-supermarket-detail-detail',
  templateUrl: './supermarket-detail-detail.component.html',
  styleUrls: ['./supermarket-detail-detail.component.scss']
})
export class SupermarketDetailDetailComponent implements OnInit {

  @Input() supermarketDetailId: string;
  @Input() supermarketCode: string;
  @Input() typeSupermarket: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(SupermarketDetailCreateComponent) _supermarketDetailCreateComponent;

  supermarketDetail = this.service.sample
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: SupermarketDetailService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService) {
  }
  ngOnInit(): void {
  }

  back() {
    this.close();
  }

  open() {
    this.isHidden = false;
    this.getDetail(this.supermarketDetailId);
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
          this.supermarketDetail = result.data;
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
    this._supermarketDetailCreateComponent.supermarketCode = this.supermarketDetail.superMarketCode;
    this._supermarketDetailCreateComponent.typeSupermarket = this.supermarketDetail.typeDetail.code;
    this._supermarketDetailCreateComponent.supermarketId = this.supermarketDetail.id;
    this._supermarketDetailCreateComponent.open();
  }

  closeSupermarketDetailCreate() {
    this.getDetail(this._supermarketDetailCreateComponent.supermarketId)
    this.typeSupermarket = this.supermarketDetail.typeDetail.code
  }

  delete() {
    this.title = "zoning-management-supermarket-det-confirmdelete_title";
    this.subTitle = "zoning-management-supermarket-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open();
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.supermarketDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-supermarket-det-delete-success'));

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
    this._supermarketDetailCreateComponent.supermarketDetId = this.supermarketDetail.id
    this._supermarketDetailCreateComponent.unHide();
  }

}

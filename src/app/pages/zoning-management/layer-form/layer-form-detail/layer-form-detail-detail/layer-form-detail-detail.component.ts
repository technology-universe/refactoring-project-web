import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MarketDetailModel } from '@app/pages/zoning-management/shared/models/market.model';
import { MarketDetailService } from '@app/pages/zoning-management/shared/services/market-detail.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
// import { MarketDetailCreateComponent } from '../market-detail-create/market-detail-create.component';
import { LayerFormDetailCreateComponent } from '../layer-form-detail-create/layer-form-detail-create.component';

@Component({
  selector: 'layer-form-detail-detail',
  templateUrl: './layer-form-detail-detail.component.html',
  styleUrls: ['./layer-form-detail-detail.component.scss']
})
export class LayerFormDetailDetailComponent implements OnInit {

  @Input() marketDetailId: string;
  @Input() marketCode: string;
  @Input() typeMarket: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(LayerFormDetailCreateComponent) _marketDetailCreateComponent;

  marketDetail = this.service.sample
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: MarketDetailService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService) {
  }
  ngOnInit(): void {
  }

  back() {
    this.close();
  }

  open() {
    this.isHidden = false;
    this.getDetail(this.marketDetailId);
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
          this.marketDetail = result.data;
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
    this._marketDetailCreateComponent.marketCode = this.marketDetail.marketsCode;
    this._marketDetailCreateComponent.typeMarket = this.marketDetail.typeDetail.code;
    this._marketDetailCreateComponent.marketId = this.marketDetail.id;
    this._marketDetailCreateComponent.open();
  }

  closeMarketDetailCreate() {
    this.getDetail(this._marketDetailCreateComponent.marketId)
    this.typeMarket = this.marketDetail.typeDetail.code
  }

  delete() {
    this.title = "zoning-management-market-det-confirmdelete_title";
    this.subTitle = "zoning-management-market-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open();
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.marketDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-market-det-delete-success'));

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
    this._marketDetailCreateComponent.marketId = this.marketDetail.id
    this._marketDetailCreateComponent.unHide();
  }

}

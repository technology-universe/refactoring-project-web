import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ChemistryExplosiveDetailService } from '@app/pages/zoning-management/shared/services/chemistry-explosive-detail.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ChemistryExplosiveDetailCreateComponent } from '../chemistry-explosive-detail-create/chemistry-explosive-detail-create.component';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'chemistry-explosive-detail-detail',
  templateUrl: './chemistry-explosive-detail-detail.component.html',
  styleUrls: ['./chemistry-explosive-detail-detail.component.scss']
})
export class ChemistryExplosiveDetailDetailComponent implements OnInit {
  @Input() marketDetailId: string;
  @Input() marketCode: string;
  @Input() typeMarket: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(ChemistryExplosiveDetailCreateComponent) _marketDetailCreateComponent;

  marketDetail = this.service.sample;
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: ChemistryExplosiveDetailService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService,
    private authService: AuthService) {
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
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  edit() {
    this._marketDetailCreateComponent.marketCode = this.marketDetail.chemistryAndExplosivesCode;
    // this._marketDetailCreateComponent.typeMarket = this.marketDetail.typeDetail.code;
    this._marketDetailCreateComponent.marketId = this.marketDetail.id;
    this._marketDetailCreateComponent.open();
  }

  closeMarketDetailCreate() {
    this.getDetail(this._marketDetailCreateComponent.marketId);
    // this.typeMarket = this.marketDetail.typeDetail.code
  }

  delete() {
    this.title = "zoning-management-chemistry-explosives-confirm-delete_titl";
    this.subTitle = "zoning-management-chemistry-explosives-confirm_delete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open();
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.marketDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-chemistry-explosives-det-delete-success'));

          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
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
    this._marketDetailCreateComponent.marketId = this.marketDetail.id;
    this._marketDetailCreateComponent.unHide();
  }

}

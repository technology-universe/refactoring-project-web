import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { MiningMineralModel } from '../../shared/models/mining-mineral.model';
import { MiningMineralService } from '../../shared/services/mining-mineral.service';
import { MiningMineralCreateComponent } from '../mining-mineral-create/mining-mineral-create.component';
import { MiningMineralDetailComponent } from '../mining-mineral-detail/mining-mineral-detail.component';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'detail-mining-mineral',
  templateUrl: './detail-mining-mineral.component.html',
  styleUrls: ['./detail-mining-mineral.component.scss']
})
export class DetailMiningMineralComponent implements OnInit {

  @Input() marketId: string;
  @Output() onClose = new EventEmitter<object>();
  @ViewChild(MiningMineralCreateComponent) _createMarket
  @ViewChild(ConfirmModalComponent) _deleteModal;
  @ViewChild(MiningMineralDetailComponent) _marketDetailComponent;
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  marketDetail: MiningMineralModel = this.service.sample;
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: MiningMineralService, public toast: ToastrService,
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
    this.service.elecEnergyId = this.marketId;
    this.getDetail();
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }

  getDetail() {
    try {
      this.service.getDetail(this.marketId).subscribe(rs => {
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
    this._createMarket.marketId = this.marketId;
    this._createMarket.open();
  }

  closeCreateComponent() {
    this.marketId = this.service.elecEnergyId;
    this.getDetail();
  }


  delete() {
    this.title = "zoning-management-market-confirmdelete_title";
    this.subTitle = "zoning-management-market-confirmdelete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(this.marketId);
  }

  submit() {
    this._deleteModal.close();
    try {
      this.service.delete(this.marketDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-market-delete-success'));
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

  downloadFile() {
    if (this.marketDetail.attachedFile == '' || this.marketDetail.attachedFile == null) {
      this.toast.error(this.translate.instant('file-download-invalid'));
    }
    else {
      window.open(this.marketDetail.attachedFile);
    }
  }

  //#region industrial cluster detail
  openMarketDetail() {
    // if (type == 'CHO_MOI') {
    //   this._marketDetailComponent.numOfmarketDetail = this.marketDetail.numOfEtlMark
    // }
    // else if (type == 'CHO_GIAITOA') {
    //   this._marketDetailComponent.numOfmarketDetail = this.marketDetail.numOfDslMark
    // }
    // else if (type == 'CHO_NANGCAP') {
    //   this._marketDetailComponent.numOfmarketDetail = this.marketDetail.numOfUpgMark
    // }
    // else if (type == 'CHO_RAKHOIQUYHOACH') {
    //   this._marketDetailComponent.numOfmarketDetail = this.marketDetail.numOfMarkCanPln
    // }
    // else { }
    this._marketDetailComponent.marketCode = this.marketDetail.code;
    // this._marketDetailComponent.typeMarket = type;
    this._marketDetailComponent.open();
  }

  closeMarketDetail() {
    this.marketId = this.service.elecEnergyId;
    this.getDetail();
  }

  choseLocation() {
    this.choseLocationIndCltDet.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._marketDetailComponent.unHide();
  }


}

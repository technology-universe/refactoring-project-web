import { Component, EventEmitter, OnInit, Input, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { TradeSectorModel } from '../../shared/models/trade-sector.model';
import { TradeSectorService } from '@app/pages/zoning-management/shared/services/trade-sector.service';
import { AuthService } from '@core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TradeSectorCreateComponent } from '../trade-sector-create/trade-sector-create.component';
import { TradeSectorDetailComponent } from '../trade-sector-detail/trade-sector-detail.component';

@Component({
  selector: 'detail-trade-sector',
  templateUrl: './detail-trade-sector.component.html',
  styleUrls: ['./detail-trade-sector.component.scss']
})
export class DetailTradeSectorComponent implements OnInit {

  @Input() marketId: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDet = new EventEmitter<object>();
  @Output() onAction = new EventEmitter<object>();
  @ViewChild(ConfirmModalComponent) _deleteModal;
  @ViewChild(TradeSectorDetailComponent) _tradeSectorComponent;
  @ViewChild(TradeSectorCreateComponent) _createMarket

  tradeSector: TradeSectorModel = this.service.sample;
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: true
  };
  //listCareer: string
  constructor(public service: TradeSectorService, public toast: ToastrService,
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
    this.service.marketDetailId = this.marketId;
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
          this.tradeSector = result.data;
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
    this.marketId = this.service.marketDetailId;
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
      this.service.delete(this.tradeSector.id).subscribe(rs => {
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
    if (this.tradeSector.attachedFile == '' || this.tradeSector.attachedFile == null) {
      this.toast.error(this.translate.instant('file-download-invalid'));
    }
    else {
      window.open(this.tradeSector.attachedFile);
    }
  }

  //#region trade sector
  opentradeSectorDetail() {
    // if (type == 'CHO_MOI') {
    //   this._tradeSectorComponent.numOftradeSector = this.tradeSector.numOfEtlMark
    // }
    // else if (type == 'CHO_GIAITOA') {
    //   this._tradeSectorComponent.numOftradeSector = this.tradeSector.numOfDslMark
    // }
    // else if (type == 'CHO_NANGCAP') {
    //   this._tradeSectorComponent.numOftradeSector = this.tradeSector.numOfUpgMark
    // }
    // else if (type == 'CHO_RAKHOIQUYHOACH') {
    //   this._tradeSectorComponent.numOftradeSector = this.tradeSector.numOfMarkCanPln
    // }
    // else { }
    this._tradeSectorComponent.marketCode = this.tradeSector.code;
    // this._tradeSectorComponent.typeMarket = type;
    this._tradeSectorComponent.open();
  }

  closetradeSectorDetail() {
    this.marketId = this.service.marketDetailId;
    this.getDetail();
  }

  choseLocation() {
    this.choseLocationIndCltDet.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._tradeSectorComponent.unHide();
  }
  //#endregion

}

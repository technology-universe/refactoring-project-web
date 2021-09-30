import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { TradeSectorModel } from '../../shared/models/trade-sector.model';
import { TradeSectorService } from '@app/pages/zoning-management/shared/services/trade-sector.service';
import { AuthService } from '@core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'detail-trade-sector',
  templateUrl: './detail-trade-sector.component.html',
  styleUrls: ['./detail-trade-sector.component.scss']
})
export class DetailTradeSectorComponent implements OnInit {

  //@Input() indCltId: string;
  @Output() onClose = new EventEmitter<object>();
  @ViewChild(ConfirmModalComponent) deleteModal;
  @Output() choseLocationIndCltDet = new EventEmitter<object>();
  @Output() onAction = new EventEmitter<object>();

  tradeSector: TradeSectorModel = this.service.sample
  isHidden: boolean = true;
  indCltId: string;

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
    this.service.tradeSectorId = this.indCltId
    this.getDetail();
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }

  getDetail() {
    try {
      this.service.getDetail(this.indCltId).subscribe(rs => {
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
    // tạm
    // this._createClusters.indCltId = this.indCltId
    // this._createClusters.open();
    this.onAction.emit({
      type: "edit",
      id: this.indCltId
    });
    this.close();
  }

  closeCreateComponent() {
    this.getDetail()
  }


  delete() {
    this.title = "zoning-management-ind-cluster-confirmdelete_title";
    this.subTitle = "zoning-management-ind-cluster-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.indCltId);
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.tradeSector.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-ind-cluster-delete-success'));

          this.back()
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
      this.toast.error(this.translate.instant('file-download-invalid'))
    }
    else {
      window.open(this.tradeSector.attachedFile)
    }
  }

  //#region industrial cluster detail
  openIndustrialClusterDetail(type: string) {
    // tạm
    // if (type == 'CCN_MOI'){
    //     this._industrialClusterDetailComponent.numOfIndClusterDetail = this.tradeSector.numOfNewIndClt
    // }
    // else if (type == 'CCN_CHINHTRANG') {
    //     this._industrialClusterDetailComponent.numOfIndClusterDetail = this.tradeSector.numOfUpgIndClt
    // }
    // else if (type == 'CCN_MORONG') {
    //     this._industrialClusterDetailComponent.numOfIndClusterDetail = this.tradeSector.numOfNewIndCltExp
    // }
    // else {}
    // this._industrialClusterDetailComponent.industrialClusterCode = this.tradeSector.code;
    // this._industrialClusterDetailComponent.typeIndClt = type;
    // this._industrialClusterDetailComponent.open();
  }

  closeIndustrialClusterDetail() {
    this.getDetail()
  }

  choseLocation() {
    this.choseLocationIndCltDet.emit();
    this.isHidden = true;
  }

  async unHide() {
    // tạm
    // this.isHidden = false;
    // await this._createClusters.unHide().toPromise();
  }


}

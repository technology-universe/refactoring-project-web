import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { MallModel } from '../../shared/models/mall.model';
import { MallService } from '../../shared/services/mall.service';
import { MallCreateComponent } from '../mall-create/mall-create.component';
import { MallDetailComponent } from '../mall-detail/mall-detail.component';

@Component({
  selector: 'app-detail-mall',
  templateUrl: './detail-mall.component.html',
  styleUrls: ['./detail-mall.component.scss']
})
export class DetailMallComponent implements OnInit {

  @Input() mallId: string;
  @Output() onClose = new EventEmitter<object>();
  @ViewChild(MallCreateComponent) _createMall
  @ViewChild(ConfirmModalComponent) _deleteModal;
  @ViewChild(MallDetailComponent) _mallDetailComponent;
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  mallDetail: MallModel = this.service.sample
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: MallService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService) {
  }
  ngOnInit(): void {
  }

  back() {
    this.close();
  }

  open() {
    this.isHidden = false;
    this.service.mallId = this.mallId
    this.getDetail();
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }

  getDetail() {
    try {
      this.service.getDetail(this.mallId).subscribe(rs => {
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
    this._createMall.mallId = this.mallId
    this._createMall.open();
  }

  closeCreateComponent() {
    this.getDetail();
  }


  delete() {
    this.title = "zoning-management-mall-confirmdelete_title";
    this.subTitle = "zoning-management-mall-confirmdelete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(this.mallId);
  }

  submit() {
    this._deleteModal.close();
    try {
      this.service.delete(this.mallDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-mall-delete-success'));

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

  downloadFile() {
    if (this.mallDetail.attachedFile == '' || this.mallDetail.attachedFile == null) {
      this.toast.error(this.translate.instant('file-download-invalid'))
    }
    else {
      window.open(this.mallDetail.attachedFile)
    }
  }

  //#region industrial cluster detail
  openMallDetail(type: string) {
    if (type == 'TTTM_MOI') {
      this._mallDetailComponent.numOfMallDetail = this.mallDetail.numOfEtlMalls
    }
    else if (type == 'TTTM_GIAITOA') {
      this._mallDetailComponent.numOfMallDetail = this.mallDetail.numOfDslMalls
    }
    else if (type == 'TTTM_NANGCAP') {
      this._mallDetailComponent.numOfMallDetail = this.mallDetail.numOfUpgMalls
    }
    else if (type == 'TTTM_RAKHOIQUYHOACH') {
      this._mallDetailComponent.numOfMallDetail = this.mallDetail.numOfMallsCanPln
    }
    else { }
    this._mallDetailComponent.mallCode = this.mallDetail.code;
    this._mallDetailComponent.typeMall = type;
    this._mallDetailComponent.open();
  }

  closeMallDetail() {
    this.mallId = this.service.mallId
    this.getDetail()
  }

  choseLocation() {
    this.choseLocationIndCltDet.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._mallDetailComponent.unHide()
  }
}

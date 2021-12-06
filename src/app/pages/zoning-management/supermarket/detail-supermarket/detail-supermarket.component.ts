import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { SupermarketModel } from '../../shared/models/supermarket.model';
import { SupermarketService } from '../../shared/services/supermarket.service';
import { SupermarketCreateComponent } from '../supermarket-create/supermarket-create.component';
import { SupermarketDetailComponent } from '../supermarket-detail/supermarket-detail.component';

@Component({
  selector: 'app-detail-supermarket',
  templateUrl: './detail-supermarket.component.html',
  styleUrls: ['./detail-supermarket.component.scss']
})
export class DetailSupermarketComponent implements OnInit {

  @Input() supermarketId: string;
  @Output() onClose = new EventEmitter<object>();
  @ViewChild(SupermarketCreateComponent) _createSupermarket
  @ViewChild(ConfirmModalComponent) _deleteModal;
  @ViewChild(SupermarketDetailComponent) _supermarketDetailComponent;
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  supermarketDetail: SupermarketModel = this.service.sample
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: SupermarketService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService) {
  }
  ngOnInit(): void {
  }

  back() {
    this.close();
  }

  open() {
    this.isHidden = false;
    this.service.supermarketId = this.supermarketId
    this.getDetail();
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }

  getDetail() {
    try {
      this.service.getDetail(this.supermarketId).subscribe(rs => {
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
    this._createSupermarket.supermarketId = this.supermarketId
    this._createSupermarket.open();
  }

  closeCreateComponent() {
    this.supermarketId = this.service.supermarketId
    this.getDetail()
  }


  delete() {
    this.title = "zoning-management-supermarket-confirmdelete_title";
    this.subTitle = "zoning-management-supermarket-confirmdelete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(this.supermarketId);
  }

  submit() {
    this._deleteModal.close();
    try {
      this.service.delete(this.supermarketDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-supermarket-delete-success'));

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
    if (this.supermarketDetail.attachedFile == '' || this.supermarketDetail.attachedFile == null) {
      this.toast.error(this.translate.instant('file-download-invalid'))
    }
    else {
      window.open(this.supermarketDetail.attachedFile)
    }
  }

  //#region industrial cluster detail
  openSupermarketDetail(type: string) {
    if (type == 'SIEUTHI_MOI') {
      this._supermarketDetailComponent.numOfSupermarketDetail = this.supermarketDetail.numOfEtlSupMark
    }
    else if (type == 'SIEUTHI_GIAITOA') {
      this._supermarketDetailComponent.numOfSupermarketDetail = this.supermarketDetail.numOfDslSupMark
    }
    else if (type == 'SIEUTHI_NANGCAP') {
      this._supermarketDetailComponent.numOfSupermarketDetail = this.supermarketDetail.numOfUpgSupMark
    }
    else if (type == 'SIEUTHI_RAKHOIQUYHOACH') {
      this._supermarketDetailComponent.numOfSupermarketDetail = this.supermarketDetail.numOfSupMarkCanPln
    }
    else { }
    this._supermarketDetailComponent.supermarketCode = this.supermarketDetail.code;
    this._supermarketDetailComponent.typeSupermarket = type;
    this._supermarketDetailComponent.open();
  }

  closeSupermarketDetail() {
    this.supermarketId = this.service.supermarketId
    this.getDetail()
  }

  choseLocation() {
    this.choseLocationIndCltDet.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._supermarketDetailComponent.unHide()
  }


}

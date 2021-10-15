import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { PetrolModel } from '../../shared/models/petrol.model';
import { PetrolService } from '../../shared/services/petrol.service';
import { PetrolCreateComponent } from '../petrol-create/petrol-create.component';
import { PetrolDetailComponent } from '../petrol-detail/petrol-detail.component';

@Component({
  selector: 'app-detail-petrol',
  templateUrl: './detail-petrol.component.html',
  styleUrls: ['./detail-petrol.component.scss']
})
export class DetailPetrolComponent implements OnInit {

  @Input() petrolId: string;
  @Output() onClose = new EventEmitter<object>();
  @ViewChild(PetrolCreateComponent) _createPetrol
  @ViewChild(ConfirmModalComponent) _deleteModal;
  @ViewChild(PetrolDetailComponent) _petrolDetailComponent;
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  petrolDetail: PetrolModel = this.service.sample
  isHidden: boolean = true;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  listCareer: string
  constructor(public service: PetrolService, public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService) {
  }
  ngOnInit(): void {
  }

  back() {
    this.close();
  }

  open() {
    this.isHidden = false;
    this.service.petrolId = this.petrolId
    this.getDetail();
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }

  getDetail() {
    try {
      this.service.getDetail(this.petrolId).subscribe(rs => {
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
    this._createPetrol.petrolId = this.petrolId
    this._createPetrol.open();
  }

  closeCreateComponent() {
    this.getDetail()
  }


  delete() {
    this.title = "zoning-management-petrol-confirmdelete_title";
    this.subTitle = "zoning-management-petrol-confirmdelete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(this.petrolId);
  }

  submit() {
    this._deleteModal.close();
    try {
      this.service.delete(this.petrolDetail.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-petrol-delete-success'));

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
    if (this.petrolDetail.attachedFile == '' || this.petrolDetail.attachedFile == null) {
      this.toast.error(this.translate.instant('file-download-invalid'))
    }
    else {
      window.open(this.petrolDetail.attachedFile)
    }
  }

  //#region industrial cluster detail
  openPetrolDetail(type: string) {
    if (type == 'PETROL_CUAHANGMOI') {
      this._petrolDetailComponent.numOfPetrolDetail = this.petrolDetail.numOfNewStore
    }
    else if (type == 'PETROL_KHOMOI') {
      this._petrolDetailComponent.numOfPetrolDetail = this.petrolDetail.numOfNewStorage
    }
    else { }
    this._petrolDetailComponent.petrolCode = this.petrolDetail.code;
    this._petrolDetailComponent.typePetrol = type;
    this._petrolDetailComponent.open();
  }

  closePetrolDetail() {
    this.petrolId = this.service.petrolId
    this.getDetail()
  }

  choseLocation() {
    this.choseLocationIndCltDet.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._petrolDetailComponent.unHide()
  }
}

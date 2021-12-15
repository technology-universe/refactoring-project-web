import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core/services/auth/auth.service';
import { LayerFormDetailCreateComponent } from '../layer-form-detail-create/layer-form-detail-create.component';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { PopupConfig } from '@app/pages/zoning-management/reused/popup-data/poup-data.config';
import { Basic } from '@core/lib/basic';
import { LayerFormService } from '@app/pages/zoning-management/shared/services/layer-form.service';

@Component({
  selector: 'layer-form-detail-detail',
  templateUrl: './layer-form-detail-detail.component.html',
  styleUrls: ['./layer-form-detail-detail.component.scss']
})
export class LayerFormDetailDetailComponent implements OnInit {

  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(LayerFormDetailCreateComponent) _planningDetailListCreateComponent;

  planningDetailList: any; //= this.service.sample
  isHidden: boolean = true;
  planningDetailId: string;
  planningCode: string;
  planningType: string;
  service: any;
  layerFields: LayerFieldsModel[] = [];
  listLeft: any[] = [];
  listRight: any[] = [];
  _notShowingFields: string[] = PopupConfig.notShowingFields;
  _showDetailPlanning: any[] = PopupConfig.showPlanning;
  layerCode: any;

  titleDetail: string;
  titleDelete: string;
  titleUpdate: string;
  subTitleDelete: string;
  notifyDeteleSuccess: string;
  modalType: string;
  listCareer: string;

  constructor(public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService,
    private authService: AuthService, private layerFormService: LayerFormService) {
  }
  ngOnInit(): void {
    this.layerFormService.childEventListner().subscribe(data => {
      this.isHidden = true;
    });
  }

  //#region event form
  back() {
    this.close();
  }

  open(data: any) {
    this.layerFields = [];
    this.listLeft = [];
    this.listRight = [];
    this.isHidden = false;
    this.planningDetailId = data.planningDetailId;
    this.service = data.service;
    this.titleDetail = data.titleDetail;
    this.titleUpdate = data.titleUpdate;
    this.subTitleDelete = data.subTitleDelete;
    this.layerFields = data.layerFields;
    this.notifyDeteleSuccess = data.notifyDeteleSuccess;
    this.separateFields();
    this.getDetail(this.planningDetailId);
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
          this.planningDetailList = result.data;
          // console.log({ planningDetailList: this.planningDetailList });
          for (const [key, value] of Object.entries(this.planningDetailList)) {
            for (let field of this.listLeft) {
              if (key.toLowerCase() == field.code.toLowerCase()) {
                field.value = value;
              }
            }
            for (let field of this.listRight) {
              if (key.toLowerCase() == field.code.toLowerCase()) {
                field.value = value;
              }
            }
          }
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
    this._planningDetailListCreateComponent.marketCode = this.planningDetailList.marketsCode;
    this._planningDetailListCreateComponent.typeMarket = this.planningDetailList.typeDetail.code;
    this._planningDetailListCreateComponent.marketId = this.planningDetailList.id;
    this._planningDetailListCreateComponent.open();
  }

  closePlanningDetailCreate() {
    this.getDetail(this._planningDetailListCreateComponent.marketId);
    this.planningType = this.planningDetailList.typeDetail.code;
  }

  delete() {
    // this.title = "zoning-management-market-det-confirmdelete_title";
    // this.subTitleDelete = "zoning-management-market-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open();
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.planningDetailList.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-market-det-delete-success'));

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
    this._planningDetailListCreateComponent.marketId = this.planningDetailList.id
    this._planningDetailListCreateComponent.unHide();
  }
  //#region event form

  //#region show planning detail
  separateFields() {
    let numSeparate = (this.layerFields.length - this.layerFields.length % 2) / 2;
    // remove field not show
    for (let i = 0; i < this.layerFields.length; i++) {
      if (!this.checkNotShowingField(this.layerFields[i].code)) {
        this.layerFields.splice(i, 1);
      }
    }

    for (let i = 0; i < numSeparate; i++) {
      this.listLeft.push(this.layerFields[i]);
    }
    for (let i = numSeparate; i < this.layerFields.length; i++) {
      this.listRight.push(this.layerFields[i]);
    }

    console.log({ listLeft: this.listLeft, listRight: this.listRight });
  }

  checkNotShowingField(field: string) {
    if (this._notShowingFields.includes(Basic.lowercaseFirstLetter(field))) return false;
    else return true;
  }

  isString(val): boolean { return typeof val == "string"; }

  isShowDetailPlan(field) {
    let res = false;
    for (let check of this._showDetailPlanning) {
      if (check.field.toLowerCase() == field.toLowerCase()) {
        res = true;
        break;
      }
    }
    return res;
  }

  getValuePlanning(field) {
    let res = '';
    for (let check of this._showDetailPlanning) {
      if (check.field.toLowerCase() == field.toLowerCase()) {
        res = check.value;
        break;
      }
    }
    return res;
  }
  //#endregion show planning detail

}

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { LayerFormCreateComponent } from '../layer-form-create/layer-form-create.component';
import { LayerFormDetailComponent } from '../layer-form-detail/layer-form-detail.component';
import { AuthService } from '@core/services/auth/auth.service';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { PopupConfig } from '@app/pages/zoning-management/reused/popup-data/poup-data.config';
import { Basic } from '@core/lib/basic';

@Component({
    selector: 'detail-layer-form',
    templateUrl: './detail-layer-form.component.html',
    styleUrls: ['./detail-layer-form.component.scss']
})
export class DetailLayerFormComponent implements OnInit {
    @Input() marketId: string;
    @Output() onClose = new EventEmitter<object>();
    @ViewChild(LayerFormCreateComponent) _create;
    @ViewChild(ConfirmModalComponent) _deleteModal;
    @ViewChild(LayerFormDetailComponent) _detailComponent;
    @Output() choseLocationIndCltDet = new EventEmitter<object>();

    dataDetail: any; // = this.service.sample;
    isHidden: boolean = true;

    title: string;
    subTitle: string;
    modalType: string;

    listCareer: string;
    planningId: string;
    service: any;
    layerFields: LayerFieldsModel[] = [];
    listLeft: any[] = [];
    listRight: any[] = [];
    _notShowingFields: string[] = PopupConfig.notShowingFields;
    _showDetailPlanning: any[] = PopupConfig.showPlanning;

    constructor(public toast: ToastrService,
        public activatedRoute: ActivatedRoute, public translate: TranslateService,
        private authService: AuthService) {
    }
    ngOnInit(): void {
    }

    //#region event form
    back() {
        this.close();
    }

    open(planningId, service, layerFields) {
        this.isHidden = false;
        this.layerFields = [];
        this.listLeft = [];
        this.listRight = [];
        // this.service.marketId = this.marketId;
        this.planningId = planningId;
        this.service = service;
        this.layerFields = layerFields;
        this.separateFields();
        this.getDetail();
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }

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
    //#endregion event form

    //#region get data & exec event
    getDetail() {
        try {
            this.service.getDetail(this.marketId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.dataDetail = result.data;
                    console.log({ dataDetail: this.dataDetail });
                    for (const [key, value] of Object.entries(this.dataDetail)) {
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

                    // console.log({ layerFieldsLeft: this.listLeft, layerFieldsRight: this.listRight });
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
        this._create.marketId = this.marketId;
        this._create.open();
    }

    closeCreateComponent() {
        this.marketId = this.service.marketId;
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
            this.service.delete(this.dataDetail.id).subscribe(rs => {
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
        if (this.dataDetail.attachedFile == '' || this.dataDetail.attachedFile == null) {
            this.toast.error(this.translate.instant('file-download-invalid'));
        }
        else {
            window.open(this.dataDetail.attachedFile);
        }
    }
    //#endregion get data & exec event

    //#region planning detail form
    openPlanningDetail(type: string) {
        if (type == 'CHO_MOI') {
            this._detailComponent.numOfdataDetail = this.dataDetail.numOfEtlMark;
        }
        else if (type == 'CHO_GIAITOA') {
            this._detailComponent.numOfdataDetail = this.dataDetail.numOfDslMark;
        }
        else if (type == 'CHO_NANGCAP') {
            this._detailComponent.numOfdataDetail = this.dataDetail.numOfUpgMark;
        }
        else if (type == 'CHO_DUAKHOIQH') {
            this._detailComponent.numOfdataDetail = this.dataDetail.numOfMarkCanPln;
        }
        else { }
        this._detailComponent.marketCode = this.dataDetail.code;
        this._detailComponent.typeMarket = type;
        this._detailComponent.open();
    }

    closeDetail() {
        this.marketId = this.service.marketId;
        this.getDetail();
    }

    choseLocation() {
        this.choseLocationIndCltDet.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._detailComponent.unHide();
    }
    //#endregion planning detail form


}

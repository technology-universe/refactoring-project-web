import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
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
import { LayerFormService } from '@app/pages/zoning-management/shared/services/layer-form.service';

@Component({
    selector: 'detail-layer-form',
    templateUrl: './detail-layer-form.component.html',
    styleUrls: ['./detail-layer-form.component.scss']
})
export class DetailLayerFormComponent implements OnInit {
    @Output() onClose = new EventEmitter<object>();
    @ViewChild(LayerFormCreateComponent) _create;
    @ViewChild(ConfirmModalComponent) _deleteModal;
    @ViewChild(LayerFormDetailComponent) _detailList;
    @Output() choseLocationIndCltDet = new EventEmitter<object>();
    @Output() onAction = new EventEmitter<object>();

    dataDetail: any; // = this.service.sample;
    isHidden: boolean = true;

    title: string;
    titleDelete: string;
    subTitleDelete: string;
    modalType: string;
    objType: string;
    listTypes: any[] = [];
    layerCode: string;

    listCareer: string;
    planningId: string;
    planningCode: string;
    service: any;
    layerFields: LayerFieldsModel[] = [];
    listLeft: any[] = [];
    listRight: any[] = [];
    _notShowingFields: string[] = PopupConfig.notShowingFields;
    _showDetailPlanning: any[] = PopupConfig.showPlanning;
    formCall: string;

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

    open(data) {
        this.isHidden = false;
        this.layerFields = [];
        this.listLeft = [];
        this.listRight = [];
        // this.service.marketId = this.marketId;
        // console.log({ datatransfer: data });
        this.planningId = data.planningId;
        this.planningCode = data.planningCode;
        this.service = data.service;
        this.layerFields = data.layerFields;
        this.titleDelete = data.titleDetele;
        this.subTitleDelete = data.subTitleDelete;
        this.title = data.titleDetail;
        this.objType = data.objType;
        this.layerCode = data.layerCode;
        this.formCall = data.formCall;
        this.separateFields();
        this.getDetail();
        // this.getObjTypeByObjClass(this.objType);
    }

    close() {
        this.isHidden = true;
        this.onClose.emit({ formCall: this.formCall });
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
    //#endregion event form

    //#region get data & exec event
    getDetail() {
        try {
            this.service.getDetail(this.planningId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.dataDetail = result.data;
                    // console.log({ dataDetail: this.dataDetail });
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
        // this._create.open();
        this.onAction.emit({
            action: 'LayerFormCreate',
            planningType: '',
            planningCode: this.planningCode,
            planningId: this.planningId,
            layerCode: this.layerCode
        });
        this.isHidden = true;
    }

    closeCreateComponent() {
        this.planningId = this.service.marketId;
        this.getDetail();
    }

    delete() {
        this.modalType = "delete";
        this._deleteModal.open(this.planningId);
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
        // if (type == 'CHO_MOI') {
        //     this._detailList.numOfdataDetail = this.dataDetail.numOfEtlMark;
        // }
        // else if (type == 'CHO_GIAITOA') {
        //     this._detailList.numOfdataDetail = this.dataDetail.numOfDslMark;
        // }
        // else if (type == 'CHO_NANGCAP') {
        //     this._detailList.numOfdataDetail = this.dataDetail.numOfUpgMark;
        // }
        // else if (type == 'CHO_RAKHOIQUYHOACH') {
        //     this._detailList.numOfdataDetail = this.dataDetail.numOfMarkCanPln;
        // }
        // else { }
        // this._detailList.marketCode = this.dataDetail.code;
        // this._detailList.typeMarket = type;
        // this._detailList.open(type, this.planningCode, this.layerCode);
        this.onAction.emit({
            action: 'LayerFormDetail',
            planningType: type,
            planningId: this.planningId,
            planningCode: this.planningCode,
            layerCode: this.layerCode
        });
        this.isHidden = true;
    }

    closeDetail() {
        this.planningId = this.service.marketId;
        this.getDetail();
    }

    choseLocation() {
        this.choseLocationIndCltDet.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._detailList.unHide();
    }

    // getObjTypeByObjClass(type: string) {
    //     try {
    //         this.layerFormDetailService.getDetailTypeByObjClass(type).subscribe(rs => {
    //             let result = rs as ApiReturnModel;
    //             if (result.code == 0) {
    //                 this.listTypes = result.data;
    //                 let type1 = Object.assign({}, ...this.listTypes).name;

    //                 // console.log(type1);

    //                 //   if (this.marketId == "" || this.marketId === undefined) {
    //                 //     this.actionFormGroup.patchValue({
    //                 //       foodCode: this.marketCode,
    //                 //       marketDetailType: type1
    //                 //     })
    //                 //     this.isCreatePage = true
    //                 //   }
    //                 //   else {
    //                 //     // this.loadData(this.marketId);
    //                 //     // this.isCreatePage = false;
    //                 //   }
    //             } else {
    //                 if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //             }
    //         }, error => {
    //             this.toast.error(error.statusText);
    //         })
    //     } catch (error) {
    //         this.toast.error(error.statusText);
    //     }
    // }
    //#endregion planning detail form


}

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MarketDetailModel, ObjTypeModel } from '@app/pages/zoning-management/shared/models/market.model';
import { MarketDetailService } from '@app/pages/zoning-management/shared/services/market-detail.service';
import { AuthService } from '@core/services/auth/auth.service';
import { DistrictWardModel } from '@app/pages/zoning-management/shared/models/district-ward.model';
import { MapService } from '@app/pages/zoning-management/shared/services/map.service';
import { Basic } from '@core/lib/basic';


@Component({
    selector: 'market-detail-create',
    templateUrl: './market-detail-create.component.html',
    styleUrls: ['./market-detail-create.component.scss']
})
export class MarketDetailCreateComponent implements OnInit {

    /**********************************************
      **Component chỉnh sửa phân bổ quy hoạch chợ**
      *********************************************/
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    @ViewChild(ConfirmModalComponent) deleteModal;
    @Input() marketId: string;
    @Input() marketCode: string;
    @Input() typeMarket: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

    //#region variable constant
    title: string;
    subTitle: string;
    modalType: string;

    isHidden: boolean = true;
    listDetail: MarketDetailModel;

    indCluster: string = "";
    isShowCreate: boolean = false;
    isShowAllotmentDetail: boolean = false;

    actionFormGroup: FormGroup;
    listDistrictCodes: DistrictModel[] = [];
    listWardCodes: WardModel[] = [];
    listClusters: MarketDetailModel[] = [];
    listTypes: ObjTypeModel[] = [];
    listMarketType: any;
    listMarketKind: any;
    isCreatePage: boolean = true;
    districtWardModel: any;
    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    //#endregion
    constructor(public toast: ToastrService,
        public translate: TranslateService,
        public marketDetailService: MarketDetailService,
        private authService: AuthService,
        private mapService: MapService) {
    }

    ngOnInit(): void {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]),
            name: new FormControl('', [Validators.required]),
            districtCode: new FormControl(''),
            wardCode: new FormControl(''),
            address: new FormControl(''),
            area: new FormControl('', [Validator.FloatValidator]),
            kiot: new FormControl('', [Validator.IntegerValidator]),
            kind: new FormControl(''),
            type: new FormControl(''),
            managementRole: new FormControl(''),
            investor: new FormControl(''),
            certificate: new FormControl(''),
            purpose: new FormControl(''),
            note: new FormControl(''),
            createdAt: new FormControl(''),
            updatedAt: new FormControl(''),
            marketPlanningCode: new FormControl(),
            marketDetailType: new FormControl('')
        });

    }

    //#region load data & crud data
    loadData(id) {
        try {
            this.marketDetailService.getDetail(id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDetail = result.data;

                    if (this.listDetail['district'] != null) {
                        this.getWard(this.listDetail['district']['code']);
                    }
                    this.actionFormGroup.setValue({
                        id: this.listDetail.id,
                        code: this.listDetail.code,
                        name: this.listDetail.name,
                        districtCode: this.listDetail['district'] != null ? this.listDetail['district']['code'] : '',
                        wardCode: this.listDetail['ward'] != null ? this.listDetail['ward']['code'] : '',
                        address: this.listDetail.address == null ? '' : this.listDetail.address,
                        area: this.listDetail.area,
                        kiot: this.listDetail.kiot,
                        kind: this.listDetail.kind == null ? '' : this.listDetail.kind.code,
                        type: this.listDetail.type == null ? '' : this.listDetail.type.code,
                        managementRole: this.listDetail.managementRoles == null ? '' : this.listDetail.managementRoles,
                        investor: this.listDetail.investor == null ? null : this.listDetail.investor,
                        certificate: this.listDetail.certificateLand == null ? null : this.listDetail.certificateLand,
                        purpose: this.listDetail.purposeLand == null ? null : this.listDetail.purposeLand,
                        note: this.listDetail.note == null ? '' : this.listDetail.note,
                        createdAt: this.listDetail.createdAt == null ? '' : this.listDetail.createdAt,
                        updatedAt: this.listDetail.updatedAt == null ? '' : this.listDetail.updatedAt,
                        marketPlanningCode: this.marketCode,
                        marketDetailType: this.listDetail.typeDetail != null ? this.listDetail.typeDetail.name : null
                    });
                    if (result.data.shape && result.data.shape.type == "Point") {
                        this.districtWardModel = new DistrictWardModel();
                        this.districtWardModel.district = result.data.district;
                        this.districtWardModel.ward = result.data.ward;
                        this.districtWardModel.shape = result.data.shape;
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

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as MarketDetailModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        let districtValue = {
            'code': data.districtCode
        }

        let wardValue = {
            'code': data.wardCode
        }

        let typeDetailValue = {
            'code': this.typeMarket
        }

        let planningType = '';
        if (this.typeMarket == "CHO_MOI") {
            planningType = 'DANGQUYHOACH';
        } else if (this.typeMarket == "CHO_GIAITOA") {
            planningType = 'DANGTHUCHIENGIAITOA';
        } else if (this.typeMarket == "CHO_RAKHOIQUYHOACH") {
            planningType = 'DADUARAKHOIQUYHOACH';
        } else {
            planningType = 'DANGQUYHOACH';
        }

        let shape: any;
        // if (this.mapService.districtWard && this.mapService.districtWard !== null && this.mapService.districtWard.shape) {
        //     shape = this.mapService.districtWard.shape;
        // } else shape = null;
        if (this.marketDetailService.districtWardCoord && this.marketDetailService.districtWardCoord !== null) {
            shape = {
                coordinates: [this.marketDetailService.districtWardCoord[0], this.marketDetailService.districtWardCoord[1]],
                type: "Point"
            }
        } else shape = null;

        let kindValue = {
            code: data.kind
        }
        let typeValue = {
            code: data.type
        }
        const reqObjectData = {
            id: data.id ? data.id : null,
            code: data.code ? data.code : null,
            name: data.name ? data.name : null,
            district: data.districtCode ? districtValue : null,
            ward: data.wardCode ? wardValue : null,
            address: data.address ? data.address : null,
            area: data.area ? data.area.toString() : null,
            kiot: data.kiot ? data.kiot.toString() : null,
            kind: data.kind ? kindValue : null,
            type: data.type ? typeValue : null,
            managementRoles: form.managementRole ? form.managementRole : null,
            investor: data.investor ? data.investor : null,
            certificateLand: form.certificate ? form.certificate : null,
            purposeLand: form.purpose ? form.purpose : null,
            note: data.note ? data.note : null,
            typeDetail: form.marketDetailType ? typeDetailValue : null,
            shape: shape,
            marketsCode: form.marketPlanningCode ? form.marketPlanningCode : null,
            planningStatus: {
                code: planningType
            }
        }
        if (data.id.toString() === '' || data.id == null) {
            // Tạo mới
            try {
                this.marketDetailService.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));
                        this.close();
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        } else {
            // Cập nhật
            try {
                this.marketDetailService.update(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));

                        this.close();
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
    }

    back() {
        this.close();
    }

    //#endregion

    //#region validate form group
    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('code');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get districtCode() {
        return this.actionFormGroup.get('districtCode');
    }

    get wardCode() {
        return this.actionFormGroup.get('wardCode');
    }

    get address() {
        return this.actionFormGroup.get('address');
    }

    get area() {
        return this.actionFormGroup.get('area');
    }

    get kiot() {
        return this.actionFormGroup.get('kiot');
    }

    get kind() {
        return this.actionFormGroup.get('kind');
    }

    get type() {
        return this.actionFormGroup.get('type');
    }

    get managementRole() {
        return this.actionFormGroup.get('managementRole');
    }

    get investor() {
        return this.actionFormGroup.get('investor');
    }

    get certificate() {
        return this.actionFormGroup.get('certificate');
    }

    get purpose() {
        return this.actionFormGroup.get('purpose');
    }

    get createdAt() {
        return this.actionFormGroup.get('createdAt');
    }

    get updatedAt() {
        return this.actionFormGroup.get('updatedAt');
    }

    get marketPlanningCode() {
        return this.actionFormGroup.get('marketPlanningCode');
    }

    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }
    //#endregion

    //#region event emitter
    open() {
        this.marketDetailService.detailId = this.marketId;
        this.isHidden = false;
        // Quận/huyện
        this.getDistrict();
        // Loại chợ
        this.getMarketDetailType();

        this.getObjTypeByObjClass("MarketTypeDetail", this.typeMarket);
    }

    close() {
        this.isHidden = true;
        this.actionFormGroup.reset();
        this.actionFormGroup.setValue({
            id: '',
            code: '',
            name: '',
            districtCode: '',
            wardCode: '',
            address: '',
            area: '',
            kiot: '',
            kind: '',
            type: '',
            managementRole: '',
            investor: '',
            certificate: '',
            purpose: '',
            note: '',
            createdAt: '',
            updatedAt: '',
            marketPlanningCode: '',
            marketDetailType: ''
        })
        this.marketDetailService.districtWardCoord = null;
        this.listWardCodes = [];
        this.listDistrictCodes = [];
        this.listDetail = null;
        this.onClose.emit();
    }

    async unHide() {
        this.isHidden = false;
        await this.getMarketDetailType();
        await this.getDistrict();
        await this.getWard(this.marketDetailService.districtCode);

        let result = this.marketDetailService.detailFormGroup.value;
        this.actionFormGroup.setValue({
            id: result.id,
            code: result.code,
            name: result.name,
            districtCode: this.marketDetailService.districtCode,
            wardCode: this.marketDetailService.wardCode,
            address: result.address,
            area: result.area,
            kiot: result.kiot,
            kind: result.kind,
            type: result.type,
            managementRole: result.managementRole,
            investor: result.investor,
            certificate: result.certificate,
            purpose: result.purpose,
            note: result.note,
            createdAt: result.createdAt,
            updatedAt: result.updatedAt,
            marketPlanningCode: result.marketPlanningCode,
            marketDetailType: result.marketDetailType,
        });

        if (this.marketDetailService.detailId != "") {

            this.isCreatePage = false;
            this.typeMarket = this.marketDetailService.typeMarket
            this.marketCode = result.marketPlanningCode
            this.marketId = result.id
        }
        else {
            this.isCreatePage = true;
            this.typeMarket = this.marketDetailService.typeMarket;
            this.marketCode = result.marketPlanningCode
        }
    }
    //#endregion

    // LẤY QUẬN/HUYỆN
    async getDistrict() {
        try {
            await this.marketDetailService.getDistrict().toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDistrictCodes = result.data;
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

    // LẤY PHƯỜNG/XÃ
    async getWard(districtCode: any, wardCode?: any) {
        if (districtCode) {
            try {
                await this.marketDetailService.getWard(districtCode).toPromise().then(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.listWardCodes = result.data;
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
    }

    // LẤY LOAI PHÂN BỔ
    async getMarketDetailType() {
        try {
            await this.marketDetailService.getMarketDetailType().toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data;
                    this.listMarketType = this.listTypes.filter(t => t.objClass == 'MarketType');
                    this.listMarketKind = this.listTypes.filter(t => t.objClass == 'KindMarket');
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

    openChoseLocation() {
        this.isHidden = true;
        this.marketDetailService.detailFormGroup = this.actionFormGroup;
        this.marketDetailService.typeMarket = this.typeMarket;

        this.choseLocationIndCltDetCre.emit({});
    }

    getObjTypeByObjClass(type: string, typeDetail: string) {
        try {
            this.marketDetailService.getMarketDetailTypeByObjClass(type).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data;
                    this.listTypes = this.listTypes.filter(t => t.code == typeDetail);
                    let type1 = Object.assign({}, ...this.listTypes).name;

                    if (this.marketId == "" || this.marketId === undefined) {
                        this.actionFormGroup.patchValue({
                            marketPlanningCode: this.marketCode,
                            marketDetailType: type1
                        })
                        this.isCreatePage = true;
                    }
                    else {
                        this.loadData(this.marketId);
                        this.isCreatePage = false;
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

    trimAndRemoveDoubleSpace(data: any) {
        for (const [key, value] of Object.entries(data)) {
            if (value instanceof Array || typeof value == "boolean" || typeof value == "number") {
                continue;
            } else {
                let va = Basic.trimAndRemoveDoubleSpace(value as string);
                data[key] = va;
            }
        }
    }

}

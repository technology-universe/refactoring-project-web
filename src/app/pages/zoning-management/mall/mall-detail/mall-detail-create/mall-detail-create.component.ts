import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MallDetailModel, ObjTypeModel } from '@app/pages/zoning-management/shared/models/mall.model';
import { MallDetailService } from '@app/pages/zoning-management/shared/services/mall-detail.service';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
    selector: 'mall-detail-create',
    templateUrl: './mall-detail-create.component.html',
    styleUrls: ['./mall-detail-create.component.scss']
})
export class MallDetailCreateComponent implements OnInit {

    /********************************
      **Component chỉnh sửa phân bổ quy hoạch chợ**
      ********************************/
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    @ViewChild(ConfirmModalComponent) deleteModal;

    @Input() mallId: string;
    @Output() onClose = new EventEmitter<object>();
    @Input() mallCode: string;
    @Input() typeMall: string;

    @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

    //#region variable constant
    title: string;
    subTitle: string;
    modalType: string;

    isHidden: boolean = true;
    listDetail: MallDetailModel;

    indCluster: string = "";
    isShowCreate: boolean = false;
    isShowAllotmentDetail: boolean = false;

    changeCluster: boolean = false;
    actionFormGroup: FormGroup;
    listDistrictCodes: DistrictModel[] = [];
    listWardCodes: WardModel[] = [];
    listClusters: MallDetailModel[] = [];
    listTypes: ObjTypeModel[] = [];
    listMallType: any;
    listMallKind: any;
    isCreatePage: boolean = true;
    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    //#endregion
    constructor(public toast: ToastrService,
        public translate: TranslateService,
        public mallDetailService: MallDetailService,
        private authService: AuthService) {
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
            kind: new FormControl(''),
            managementRole: new FormControl(''),
            investor: new FormControl(''),
            investment: new FormControl('', [Validator.FloatValidator]),
            planningContent: new FormControl(''),
            note: new FormControl(''),
            createdAt: new FormControl(''),
            updatedAt: new FormControl(''),
            mallPlanningCode: new FormControl(),
            mallDetailType: new FormControl('')
        });

    }

    //#region load data & crud data
    loadData(id) {
        try {
            this.mallDetailService.getDetail(id).subscribe(rs => {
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
                        kind: this.listDetail.kind == null ? '' : this.listDetail.kind.code,
                        managementRole: this.listDetail.managementRoles == null ? '' : this.listDetail.managementRoles,
                        investor: this.listDetail.investor == null ? null : this.listDetail.investor,
                        investment: this.listDetail.investment == null ? null : this.listDetail.investment,
                        planningContent: this.listDetail.planningContent == null ? null : this.listDetail.planningContent,
                        note: this.listDetail.note == null ? '' : this.listDetail.note,
                        createdAt: this.listDetail.createdAt == null ? '' : this.listDetail.createdAt,
                        updatedAt: this.listDetail.updatedAt == null ? '' : this.listDetail.updatedAt,
                        mallPlanningCode: this.mallCode,
                        mallDetailType: this.listDetail.typeDetail != null ? this.listDetail.typeDetail.name : null
                    });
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
        let data = form as MallDetailModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        let districtValue = {
            'code': data.districtCode
        }

        let wardValue = {
            'code': data.wardCode
        }

        let typeDetailValue = {
            'code': this.typeMall
        }

        let planningType = '';
        if (this.typeMall == "TTTM_MOI") {
            planningType = 'DANGQUYHOACH';
        } else if (this.typeMall == "TTTM_GIAITOA") {
            planningType = 'DANGTHUCHIENGIAITOA';
        } else if (this.typeMall == "TTTM_RAKHOIQUYHOACH") {
            planningType = 'DADUARAKHOIQUYHOACH';
        } else {
            planningType = 'DANGQUYHOACH';
        }

        let shape: any;
        if (this.mallDetailService.districtWardCoord && this.mallDetailService.districtWardCoord !== null) {
            shape = {
                coordinates: [this.mallDetailService.districtWardCoord[0], this.mallDetailService.districtWardCoord[1]],
                type: "Point"
            }
        } else shape = null;

        let kindValue = {
            code: data.kind
        }
        const reqObjectData = {
            id: data.id ? data.id : null,
            code: data.code ? data.code : null,
            name: data.name ? data.name : null,
            district: data.districtCode ? districtValue : null,
            ward: data.wardCode ? wardValue : null,
            address: data.address ? data.address : null,
            area: data.area ? data.area.toString() : null,
            kind: data.kind ? kindValue : null,
            managementRoles: form.managementRole ? form.managementRole : null,
            investor: data.investor ? data.investor : null,
            investment: data.investment ? data.investment.toString() : null,
            planningContent: data.planningContent ? data.planningContent : null,
            note: data.note ? data.note : null,
            typeDetail: form.mallDetailType ? typeDetailValue : null,
            shape: shape,
            mallCode: form.mallPlanningCode ? form.mallPlanningCode : null,
            planningStatus: {
                code: planningType
            }
        }
        if (data.id.toString() === '' || data.id == null) {
            // Tạo mới
            try {
                this.mallDetailService.create(reqObjectData).subscribe(rs => {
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
                this.mallDetailService.update(reqObjectData).subscribe(rs => {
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

    get kind() {
        return this.actionFormGroup.get('kind');
    }

    get managementRole() {
        return this.actionFormGroup.get('managementRole');
    }

    get investor() {
        return this.actionFormGroup.get('investor');
    }

    get investment() {
        return this.actionFormGroup.get('investment');
    }

    get planningContent() {
        return this.actionFormGroup.get('planningContent');
    }

    get createdAt() {
        return this.actionFormGroup.get('createdAt');
    }

    get updatedAt() {
        return this.actionFormGroup.get('updatedAt');
    }

    get mallPlanningCode() {
        return this.actionFormGroup.get('mallPlanningCode');
    }

    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }
    //#endregion

    //#region event emitter
    open() {
        this.mallDetailService.detailId = this.mallId;
        this.isHidden = false;
        // Quận/huyện
        this.getDistrict();
        // Loại chợ
        this.getMallDetailType();

        this.getObjTypeByObjClass("MallType", this.typeMall);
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
            kind: '',
            managementRole: '',
            investor: '',
            investment: '',
            planningContent: '',
            note: '',
            createdAt: '',
            updatedAt: '',
            mallPlanningCode: '',
            mallDetailType: ''
        });
        this.listWardCodes = [];
        this.listDistrictCodes = [];
        this.listDetail = null;
        this.mallDetailService.districtWardCoord = null;
        this.onClose.emit({
            mallCode: this.mallCode
        });
    }

    async unHide() {
        this.isHidden = false;
        await this.getMallDetailType();
        await this.getDistrict();
        await this.getWard(this.mallDetailService.districtCode);

        let result = this.mallDetailService.detailFormGroup.value;
        this.actionFormGroup.setValue({
            id: result.id,
            code: result.code,
            name: result.name,
            districtCode: this.mallDetailService.districtCode,
            wardCode: this.mallDetailService.wardCode,
            address: result.address,
            area: result.area,
            kind: result.kind,
            managementRole: result.managementRole,
            investor: result.investor,
            investment: result.investment,
            planningContent: result.planningContent,
            note: result.note,
            createdAt: result.createdAt,
            updatedAt: result.updatedAt,
            mallPlanningCode: result.mallPlanningCode,
            mallDetailType: result.mallDetailType,
        });

        if (this.mallDetailService.detailId != "") {
            this.isCreatePage = false;
            this.typeMall = this.mallDetailService.typeMall;
            this.mallCode = result.mallPlanningCode;
            this.mallId = result.id;
        }
        else {
            this.isCreatePage = true
            this.typeMall = this.mallDetailService.typeMall;
            this.mallCode = result.mallPlanningCode;
        }
    }
    //#endregion

    // LẤY QUẬN/HUYỆN
    async getDistrict() {
        try {
            await this.mallDetailService.getDistrict().toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDistrictCodes = result.data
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
                await this.mallDetailService.getWard(districtCode).toPromise().then(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.listWardCodes = result.data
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
    async getMallDetailType() {
        try {
            await this.mallDetailService.getMallDetailType().toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data;
                    this.listMallType = this.listTypes.filter(t => t.objClass == 'MallType');
                    this.listMallKind = this.listTypes.filter(t => t.objClass == 'KindMall');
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
        this.mallDetailService.detailFormGroup = this.actionFormGroup;
        this.mallDetailService.typeMall = this.typeMall;

        this.choseLocationIndCltDetCre.emit({});
        this.isHidden = true;
    }

    getObjTypeByObjClass(type: string, typeDetail: string) {
        try {
            this.mallDetailService.getMallDetailTypeByObjClass(type).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data;
                    this.listTypes = this.listTypes.filter(t => t.code == typeDetail);
                    let type1 = Object.assign({}, ...this.listTypes).name;


                    if (this.mallId == "" || this.mallId === undefined) {
                        this.actionFormGroup.patchValue({
                            mallPlanningCode: this.mallCode,
                            mallDetailType: type1
                        })
                        this.isCreatePage = true
                    }
                    else {
                        this.loadData(this.mallId);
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

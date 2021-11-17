import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PetrolDetailModel, ObjTypeModel } from '@app/pages/zoning-management/shared/models/petrol.model';
import { PetrolDetailService } from '@app/pages/zoning-management/shared/services/petrol-detail.service';
import { AuthService } from '@core/services/auth/auth.service';
import { MapService } from '@app/pages/zoning-management/shared/services/map.service';
import { Basic } from '@core/lib/basic';

@Component({
    selector: 'petrol-detail-create',
    templateUrl: './petrol-detail-create.component.html',
    styleUrls: ['./petrol-detail-create.component.scss']
})
export class PetrolDetailCreateComponent implements OnInit {

    /**********************************************
      **Component chỉnh sửa phân bổ quy hoạch chợ**
      *********************************************/
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    @ViewChild(ConfirmModalComponent) deleteModal;
    @Input() petrolDetId: string;
    @Input() petrolCode: string;
    @Input() typePetrol: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

    //#region variable constant
    title: string;
    subTitle: string;
    modalType: string;

    isHidden: boolean = true;
    listDetail: PetrolDetailModel;

    indCluster: string = "";
    isShowCreate: boolean = false;
    isShowAllotmentDetail: boolean = false;

    actionFormGroup: FormGroup;
    listDistrictCodes: DistrictModel[] = [];
    listWardCodes: WardModel[] = [];
    listTypes: ObjTypeModel[] = [];
    listPetrolKind: any;
    isCreatePage: boolean = true;
    districtWardModel: any;
    constructor(public toast: ToastrService,
        public translate: TranslateService,
        public petrolDetailService: PetrolDetailService,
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
            storageCapacity: new FormControl('', [Validator.IntegerValidator]),
            kind: new FormControl(''),
            usingLandPurpose: new FormControl(''),
            managementRoles: new FormControl(''),
            note: new FormControl(''),
            createdAt: new FormControl(''),
            updatedAt: new FormControl(''),
            petrolPlanningCode: new FormControl(),
            petrolDetailType: new FormControl('')
        });

    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('code');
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

    get storageCapacity() {
        return this.actionFormGroup.get('storageCapacity');
    }

    get kind() {
        return this.actionFormGroup.get('kind');
    }

    get usingLandPurpose() {
        return this.actionFormGroup.get('usingLandPurpose');
    }

    get managementRoles() {
        return this.actionFormGroup.get('managementRoles');
    }

    get note() {
        return this.actionFormGroup.get('note');
    }

    get createdAt() {
        return this.actionFormGroup.get('createdAt');
    }

    get updatedAt() {
        return this.actionFormGroup.get('updatedAt')
    }

    //#region load data & crud data
    loadData(id) {
        try {
            this.petrolDetailService.getDetail(id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDetail = result.data;

                    if (this.listDetail['district'] != null) {
                        this.getWard(this.listDetail['district']['code']);
                    }
                    this.actionFormGroup.setValue({
                        id: this.listDetail.id,
                        code: this.listDetail.code,
                        name: this.listDetail.name == null ? '' : this.listDetail.name,
                        districtCode: this.listDetail['district'] != null ? this.listDetail['district']['code'] : '',
                        wardCode: this.listDetail['ward'] != null ? this.listDetail['ward']['code'] : '',
                        address: this.listDetail.address == null ? '' : this.listDetail.address,
                        area: this.listDetail.area,
                        storageCapacity: this.listDetail.storageCapacity == null ? '' : this.listDetail.storageCapacity,
                        kind: this.listDetail.kind == null ? '' : this.listDetail.kind.code,
                        usingLandPurpose: this.listDetail.usingLandPurpose == null ? '' : this.listDetail.usingLandPurpose,
                        managementRoles: this.listDetail.managementRoles == null ? '' : this.listDetail.managementRoles,
                        note: this.listDetail.note == null ? '' : this.listDetail.note,
                        createdAt: this.listDetail.createdAt == null ? '' : this.listDetail.createdAt,
                        updatedAt: this.listDetail.updatedAt == null ? '' : this.listDetail.updatedAt,
                        petrolPlanningCode: this.petrolCode,
                        petrolDetailType: this.listDetail.typeDetail != null ? this.listDetail.typeDetail.name : null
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
        let data = form as PetrolDetailModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        let districtValue = {
            'code': data.districtCode
        }

        let wardValue = {
            'code': data.wardCode
        }

        let typeDetailValue = {
            'code': this.typePetrol
        }

        let shape: any;
        // if (this.mapService.districtWard && this.mapService.districtWard !== null && this.mapService.districtWard.shape) {
        //     shape = this.mapService.districtWard.shape;
        // } else shape = null;
        if (this.petrolDetailService.districtWardCoord && this.petrolDetailService.districtWardCoord !== null) {
            shape = {
                coordinates: [this.petrolDetailService.districtWardCoord[0], this.petrolDetailService.districtWardCoord[1]],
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
            storageCapacity: data.storageCapacity ? data.storageCapacity.toString() : null,
            kind: data.kind ? kindValue : null,
            usingLandPurpose: data.usingLandPurpose ? data.usingLandPurpose : null,
            managementRoles: data.managementRoles ? data.managementRoles : null,
            note: data.note ? data.note : null,
            typeDetail: form.petrolDetailType ? typeDetailValue : null,
            shape: shape,
            petrolsCode: form.petrolPlanningCode ? form.petrolPlanningCode : null,
            planningStatus: {
                code: "DANGQUYHOACH"
            }
        }
        if (data.id.toString() === '' || data.id == null) {
            // Tạo mới
            try {
                this.petrolDetailService.create(reqObjectData).subscribe(rs => {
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
                this.petrolDetailService.update(reqObjectData).subscribe(rs => {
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


    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }

    open() {
        this.petrolDetailService.detailId = this.petrolDetId
        this.isHidden = false;
        // Quận/huyện
        this.getDistrict();
        // Loại chợ
        this.getPetrolDetailType();

        this.getObjTypeByObjClass("PetrolTypeDetail", this.typePetrol);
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
            storageCapacity: '',
            kind: '',
            usingLandPurpose: '',
            managementRoles: '',
            note: '',
            createdAt: '',
            updatedAt: '',
            petrolPlanningCode: '',
            petrolDetailType: '',

        });
        this.petrolDetailService.districtWardCoord = null;
        this.listWardCodes = [];
        this.listDistrictCodes = [];
        this.listDetail = null;
        this.petrolDetailService.districtWardCoord = null;
        this.onClose.emit();
    }

    async unHide() {
        this.isHidden = false;
        await this.getDistrict();
        await this.getWard(this.petrolDetailService.districtCode);
        await this.getPetrolDetailType();

        let result = this.petrolDetailService.detailFormGroup.value
        this.actionFormGroup.setValue({
            id: result.id,
            code: result.code,
            name: result.name,
            districtCode: this.petrolDetailService.districtCode,
            wardCode: this.petrolDetailService.wardCode,
            address: result.address,
            area: result.area,
            storageCapacity: result.storageCapacity,
            kind: result.kind,
            usingLandPurpose: result.usingLandPurpose,
            managementRoles: result.managementRoles,
            note: result.note,
            createdAt: result.createdAt,
            updatedAt: result.updatedAt,
            petrolPlanningCode: result.petrolPlanningCode,
            petrolDetailType: result.petrolDetailType,
        });

        if (this.petrolDetailService.detailId != "") {
            this.isCreatePage = false;
            this.typePetrol = this.petrolDetailService.typePetrol
            this.petrolCode = result.petrolPlanningCode
            this.petrolDetId = result.id
        }
        else {
            this.isCreatePage = true
            this.typePetrol = this.petrolDetailService.typePetrol;
            this.petrolCode = result.petrolPlanningCode;
        }
    }
    //#endregion

    // LẤY QUẬN/HUYỆN
    async getDistrict() {
        try {
            this.petrolDetailService.getDistrict().toPromise().then(rs => {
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
    async getWard(districtCode: any) {
        if (districtCode) {
            try {
                this.petrolDetailService.getWard(districtCode).toPromise().then(rs => {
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
    async getPetrolDetailType() {
        try {
            await this.petrolDetailService.getPetrolDetailType().toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data;
                    this.listPetrolKind = this.listTypes.filter(t => t.objClass == 'KindPetrol')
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
        this.petrolDetailService.typePetrol = this.typePetrol;
        this.petrolDetailService.detailFormGroup = this.actionFormGroup;
        this.choseLocationIndCltDetCre.emit({});
    }

    getObjTypeByObjClass(type: string, typeDetail: string) {
        try {
            this.petrolDetailService.getPetrolDetailTypeByObjClass(type).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data;
                    this.listTypes = this.listTypes.filter(t => t.code == typeDetail);
                    let type1 = Object.assign({}, ...this.listTypes).name;

                    if (this.petrolDetId == "" || this.petrolDetId === undefined) {
                        this.actionFormGroup.patchValue({
                            petrolPlanningCode: this.petrolCode,
                            petrolDetailType: type1
                        })
                        this.isCreatePage = true;
                    }
                    else {
                        this.loadData(this.petrolDetId);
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

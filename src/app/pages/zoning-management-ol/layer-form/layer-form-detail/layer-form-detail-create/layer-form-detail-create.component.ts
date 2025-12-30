import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjTypeModel } from '@app/pages/zoning-management-ol/shared/models/market.model';
import { MarketDetailService } from '@app/pages/zoning-management-ol/shared/services/market-detail.service';
import { AuthService } from '@core/services/auth/auth.service';
import { ControlBase, ControlDescriptor } from '@app/pages/zoning-management-ol/shared/utils/control-base';
import * as moment from 'moment';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { PopupConfig } from '@app/pages/zoning-management-ol/reused/popup-data/poup-data.config';
import { Basic } from '@app/core/lib/basic';
import { FieldsService } from '@core/services/fields/fields.service';
import { LayerFormService } from '@app/pages/zoning-management-ol/shared/services/layer-form.service';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Component({
    selector: 'layer-form-detail-create',
    templateUrl: './layer-form-detail-create.component.html',
    styleUrls: ['./layer-form-detail-create.component.scss']
})
export class LayerFormDetailCreateComponent implements OnInit {

    /**********************************************
    **Component chỉnh sửa phân bổ quy hoạch chợ**
    *********************************************/
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    @ViewChild(ConfirmModalComponent) deleteModal;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocation = new EventEmitter<object>();

    //#region variable constant
    title: string;
    subTitle: string;
    modalType: string;

    isHidden: boolean = true;
    indCluster: string = "";
    // isShowCreate: boolean = false;
    // isShowAllotmentDetail: boolean = false;
    form: FormGroup;
    dataForm: any = [];
    controls: ControlBase<any>[];
    planningDetail: any;
    titleUpdate: string;
    titleCreate: string;
    titleDetele: string;
    subTitleDelete: string;
    // isShowMarketDetail: boolean = false;
    stageCode: string;
    planningCodeDetail: string;
    planningCode: string;
    planningType: string;
    planningId: string;
    service: any;
    layerFields: LayerFieldsModel[] = [];
    objType: any;
    layerCode: string;
    layerSubCode: string;
    listLeft: any[] = [];
    listRight: any[] = [];
    isDisabledButton: boolean = false;
    _notShowingFields: string[] = PopupConfig.notShowingEditorFields;
    _disableFields: string[] = PopupConfig.disableFields;
    _showPlanning: any = PopupConfig.showPlanning;
    // listDistrictCodes: DistrictModel[] = [];
    listWardCodes: WardModel[] = [];
    listTypes: ObjTypeModel[] = [];
    listMarketType: any;
    listMarketKind: any;
    isCreatePage: boolean = true;
    districtWardModel: any;
    formCall: string;
    // location 
    districtWardCoord: any[];
    // districtCode: string;
    wardCode: string;
    distWard: any = {};
    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    // check permission
    objClass: string = '';
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;
    //#endregion
    constructor(public toast: ToastrService,
        public translate: TranslateService,
        public marketDetailService: MarketDetailService,
        private administrativeService: AdministrativeUnitService,
        private authService: AuthService, private layerFormService: LayerFormService,
        private fieldsService: FieldsService, private userPermService: UserPermissionService) {
            this.getWard();
    }

    ngOnInit(): void {
        this.layerFormService.parentEventListner().subscribe(async (data) => {
            if (data.isCall) {
                this.isHidden = false;
                this.districtWardCoord = data.districtWardCoord;
                // this.districtCode = data.districtCode;
                this.wardCode = data.wardCode;
                // // this.districtCode = data.districtCode;
                this.distWard = data.distWard;
                // let address = this.distWard?.ward?.name + ', ' + this.distWard?.district?.type + ' ' + this.distWard?.district?.name;
                let address = this.distWard?.ward?.name;

                // const wardControl = this.controls.find(control => control.code === "Ward");
                // wardControl.options = await this.getOptions('{CatApiURL}/Ward/of/' + this.districtCode);
                const wardControl = this.controls.find(control => control.code === "Ward");
                wardControl.options = this.listWardCodes;

                this.form.controls["Address"].setValue(address);
                // this.form.controls["District"].setValue(this.districtCode);
                this.form.controls["Ward"].setValue(this.wardCode);
            }
        });
    }

    checkPermission(objClass: ObjClassModel, type: PermissionType) {
        if (!objClass.id) return false;
        return this.userPermService.checkPermission(objClass, type)
    }

    getCurrentObjClass() {
        try {
            this.userPermService.getObjClassByCode(this.objClass, "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let data = result.data as ObjClassModel[];
                    for (let oc of data) {
                        if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
                            this.currentObjClass = oc;
                            break;
                        }
                    }
                    if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.message);
        }
    }

    async initFormGroup(data: any) {
        // init dyamic form
        this.dataForm = [];
        for (let i = 0; i < data.length; i++) {
            let controlType = '';
            let option: any = [];
            if (data[i].dataType === 'int' || data[i].dataType === 'double') controlType = 'text';
            else if (data[i].dataType === 'string') controlType = 'text';
            else if (data[i].dataType === 'DateTime') controlType = 'date';
            if (data[i].code === 'IsActive') controlType = 'checkbox';
            if (data[i].componentUI === "Combobox(SingleChoice)") {                
                if (data[i].code !== 'Ward') {
                    option = await this.getOptions(data[i].apiURL ? data[i].apiURL : '');
                } else {
                    option = this.listWardCodes;
                }
            }
            const object = {
                type: data[i].dataType,
                isValidate: data[i].required,
                display: 'selected',
                selected: 'true',
                title: '',
                accept: data[i].allowShare,
                parameters: '',
                related: [],
                value: '',
                format: '',
                options: option,
                order: data[i].seqNum,
                disabled: false,
                controlType: controlType,
                allowShare: data[i].allowShare,
                allowStatistic: data[i].allowStatistic,
                code: data[i].code,
                codeOnDb: data[i].codeOnDb,
                componentUI: data[i].componentUI,
                dataType: data[i].dataType,
                id: data[i].id,
                name: data[i].name,
                nameEn: data[i].nameEn,
                objClassCode: data[i].objClassCode,
                required: data[i].required,
                seqNum: data[i].seqNum,
                apiURL: data[i].apiURL
            };

            // thêm sự kiện lấy dữ liệu của combobox
            this.dataForm.push(object);
        }
        this.getDataControl();
    }

    get formGroupControl() {
        return this.form.controls;
    }

    //#region load data & crud data
    loadData(id) {
        if (!id) return;
        this.service.getDetail(id).subscribe(async rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.planningDetail = result.data;
                // const districtCode = this.planningDetail.district.code;
                const wardCode = this.planningDetail.ward.code;
                // const wardControl = this.controls.find(control => control.code === "Ward");
                // wardControl.options = await this.getOptions('{CatApiURL}/Ward/of/' + districtCode);
                this.form.controls["Ward"].setValue(wardCode);
                this.controls.forEach(control => {
                    for (const [key, value] of Object.entries(this.planningDetail)) {
                        if (control.code.toLowerCase() === key.toLocaleLowerCase()) {
                            this.form.controls[control.code].setValue(value);
                            if (control.controlType === "checkbox") this.form.controls[control.code].setValue(Number(value));
                            if (control.componentUI === "Combobox(SingleChoice)") {
                                let va: any = value
                                if (va === null) va = '';
                                this.form.controls[control.code].setValue(va ? va.code : va);
                            }
                        }
                        if (control.code === "StageCode") {
                            this.form.controls["StageCode"].setValue(this.planningDetail.stageCode);
                        }
                    }
                });
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    submit() {
        const reqObjectData: any = {};
        for (const [key, value] of Object.entries(this.form.controls)) {
            if (key === 'IsActive') {
                reqObjectData[Basic.lowercaseFirstLetter(key)] = value.value ? "1" : "0";
            }
            else if (key === 'Id') {
                reqObjectData[Basic.lowercaseFirstLetter(key)] = this.planningId;
            }
            else {
                reqObjectData[Basic.lowercaseFirstLetter(key)] = value.value ? value.value : null;
            }
        }
        // add value combobox type
        this.controls.forEach(control => {
            for (const [key] of Object.entries(reqObjectData)) {
                if (control.code.toLowerCase() === key.toLocaleLowerCase()) {
                    if (control.componentUI === "Combobox(SingleChoice)") {
                        reqObjectData[key] = { code: reqObjectData[key] };
                    }
                }
            }
        });
        let shape: any;
        if (this.districtWardCoord && this.districtWardCoord.length > 0) {
            shape = {
                coordinates: [this.districtWardCoord[0], this.districtWardCoord[1]],
                type: "Point"
            }
            reqObjectData["shape"] = shape;
        } else {
            shape = null;
            reqObjectData['shape'] = null
        }
        delete reqObjectData.createdAt;
        delete reqObjectData.updatedAt;
        if (this.isCreatePage) {
            // Tạo mới
            try {
                if (this.layerCode === 'ITPMallDetail') {
                    reqObjectData['mallCode'] = this.planningCode;
                    reqObjectData['typeDetail'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPSuperMarketDetail') {
                    reqObjectData['superMarketCode'] = this.planningCode;
                    reqObjectData['typeDetail'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPMechMetalDetail') {
                    reqObjectData['mechanicalAndMetallurgicalCode'] = this.planningCode;
                    // reqObjectData['typeDetail'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPIndustrialParkDetail') {
                    reqObjectData['industrialParksCode'] = this.planningCode;
                    reqObjectData['type'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPChemistryExplosiveDetail') {
                    reqObjectData['chemistryAndExplosivesCode'] = this.planningCode;
                    // reqObjectData['type'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPIndustrialClusterDetail') {
                    reqObjectData['industrialClustersCode'] = this.planningCode;
                    reqObjectData['type'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPMarketDetail') {
                    reqObjectData['marketsCode'] = this.planningCode;
                    reqObjectData['typeDetail'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPBusinessLPGDetail') {
                    reqObjectData['businessLPGCode'] = this.planningCode;
                    reqObjectData['typeDetail'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPPetrolDetail') {
                    reqObjectData['petrolsCode'] = this.planningCode;
                    reqObjectData['typeDetail'] = { code: this.planningType };
                } else if (this.layerCode === 'ITPTradeSectorDetail') {
                    reqObjectData['tradeSectorCode'] = this.planningCode;
                } else if (this.layerCode === 'ITPFoodDetail') {
                    reqObjectData['foodCode'] = this.planningCode;
                } else if (this.layerCode === 'ITPMiningMineralDetail') {
                    reqObjectData['miningAndMineralCode'] = this.planningCode;
                } else if (this.layerCode === 'ITPElectricityEnergyDetail') {
                    reqObjectData['electricityAndEnergyCode'] = this.planningCode;
                } else if (this.layerCode === 'ITPLogisticDetail') {
                    reqObjectData['logisticsServiceCode'] = this.planningCode;
                }

                if (this.layerCode === 'ITPElectricityEnergyDetail') {
                    this.service.create(reqObjectData, this.layerSubCode).subscribe(rs => {
                        let result = rs as ApiReturnModel;
                        if (result.code == 0) {
                            this.toast.success(this.translate.instant("create-success"));
                            this.close();
                        } else {
                            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                        }
                    }, error => {
                        this.toast.error(error.message);
                    })
                } else {
                    this.service.create(reqObjectData).subscribe(rs => {
                        let result = rs as ApiReturnModel;
                        if (result.code == 0) {
                            this.toast.success(this.translate.instant("create-success"));
                            this.close();
                        } else {
                            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                        }
                    }, error => {
                        this.toast.error(error.message);
                    })
                }

            } catch (error) {
                this.toast.error(error.message);
            }
        } else {
            // Cập nhật
            try {
                if (this.layerCode === 'ITPElectricityEnergyDetail') {
                    this.service.update(reqObjectData, reqObjectData['typeOfStation'].code).subscribe(rs => {
                        let result = rs as ApiReturnModel;
                        if (result.code == 0) {
                            this.toast.success(this.translate.instant("update-success"));
                            this.close();
                        } else {
                            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                        }
                    }, error => {
                        this.toast.error(error.message);
                    })
                } else {
                    this.service.update(reqObjectData).subscribe(rs => {
                        let result = rs as ApiReturnModel;
                        if (result.code == 0) {
                            this.toast.success(this.translate.instant("update-success"));

                            this.close();
                        } else {
                            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                        }
                    }, error => {
                        this.toast.error(error.message);
                    })
                }
            } catch (error) {
                this.toast.error(error.message);
            }
        }
    }

    back() {
        this.close();
    }
    //#endregion

    //#region event emitter
    open(data: any) {
        this.isHidden = false;
        this.layerFields = data.layerFields;
        this.layerCode = data.layerCode;
        this.layerSubCode = data.layerSubCode;
        this.service = data.service;
        this.objType = data.objType;
        this.planningId = data.planningId;
        this.isCreatePage = !this.planningId;
        this.planningCode = data.planningCode;
        this.planningCodeDetail = data.planningCodeDetail;
        this.planningType = data.planningType;
        this.stageCode = data.stageCode;
        this.titleUpdate = data.titleUpdate;
        this.titleCreate = data.titleCreate;
        this.titleDetele = data.titleDelete;
        this.subTitleDelete = data.subTitleDelete;
        this.formCall = data.formCall;
        this.initFormGroup(this.layerFields);
        this.isCreatePage = data.isCreatePage === 1;
        this.objClass = data.layerCode;
        this.currentObjClass = data.currentObjClass;
    }

    close() {
        this.isHidden = true;
        this.form.reset()
        // this.marketDetailService.districtWardCoord = null;
        this.listWardCodes = [];
        // this.listDistrictCodes = []
        this.planningDetail = null;
        // this.districtCode = '';
        this.wardCode = '';
        this.districtWardCoord = [];
        this.distWard = {};
        this.onClose.emit();
    }

    // // LẤY QUẬN/HUYỆN
    // async getDistrict() {
    //     try {
    //         await this.marketDetailService.getDistrict().toPromise().then(rs => {
    //             let result = rs as ApiReturnModel;
    //             if (result.code == 0) {
    //                 this.listDistrictCodes = result.data
    //             } else {
    //                 if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //             }
    //         }, error => {
    //             this.toast.error(error.message);
    //         })
    //     } catch (error) {
    //         this.toast.error(error.message);
    //     }
    // }

    // LẤY PHƯỜNG/XÃ
    getWard() {
        const provinceId = CacheAll.getCookie(CacheConst.PROVINCE_ID);
        this.administrativeService.getWardByProvinceId(provinceId, 'name', 'asc', '').toPromise().then(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listWardCodes = result.data
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }
    // getWard(districtCode: any, wardCode?: any) {
    //     if (districtCode) {
    //         try {
    //             this.marketDetailService.getWard(districtCode).toPromise().then(rs => {
    //                 let result = rs as ApiReturnModel;
    //                 if (result.code == 0) {
    //                     this.listWardCodes = result.data
    //                 } else {
    //                     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //                 }
    //             }, error => {
    //                 this.toast.error(error.message);
    //             })
    //         } catch (error) {
    //             this.toast.error(error.message);
    //         }
    //     }
    // }

    openChoseLocation() {
        this.isHidden = true;
        this.layerFormService.emitChildEvent({
            layerCode: this.layerCode,
            planningId: this.planningId,
            planningType: this.planningType,
            planningCode: this.planningCodeDetail,
            isCall: true
        });
    }

    //#region dynamic form
    toFormGroup(formGroup: FormGroup, controls: ControlBase<any>[]) {
        let defautlActive = false;
        if (this.isCreatePage) defautlActive = true;
        else defautlActive = false;
        formGroup = formGroup || new FormGroup({});
        controls.forEach(control => {
            let formControl: any;
            if (control.key === 'Code')
                formControl = new FormControl(control.value || '', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]);
            else if (control.key === 'IsActive')
                formControl = new FormControl(defautlActive);
            else if (control.dataType === 'int')
                formControl = new FormControl(control.value || 0, Validator.IntegerValidator);
            else if (control.dataType === 'double')
                formControl = new FormControl(control.value || 0, Validator.FloatValidator);
            else
                formControl = new FormControl(control.value || '');
            formGroup.addControl(control.key, formControl);
        });
        return formGroup;
    }

    getControls(descriptors: ControlDescriptor[]) {
        const controls = descriptors.map((descriptor, index) => {
            const options = {
                ...descriptor,
                controlType: descriptor.controlType,
                key: descriptor.code,
                label: descriptor.name,
                value: descriptor.value,
                isValidate: descriptor.isValidate,
                format: descriptor.format,
                changed: descriptor.changed,
                options: descriptor.options,
                related: descriptor.related,
                parameters: descriptor.parameters,
                order: descriptor.order,
                accept: descriptor.accept,
                disabled: descriptor.disabled,
                allowShare: descriptor.allowShare,
                allowStatistic: descriptor.allowStatistic,
                code: descriptor.code,
                codeOnDb: descriptor.codeOnDb,
                componentUI: descriptor.componentUI,
                dataType: descriptor.dataType,
                id: descriptor.id,
                name: descriptor.name,
                nameEn: descriptor.nameEn,
                objClassCode: descriptor.objClassCode,
                required: descriptor.required,
                seqNum: descriptor.seqNum
            };
            if (descriptor.type === 'datetime') {
                options.value = moment().format('YYYY-MM-DD');
            }
            return new ControlBase(options);
        });

        return controls.filter(x => !!x).sort((a, b) => a.order - b.order);
    }

    // lấy giá trị đổ vào trong control
    async getDataControl() {
        this.controls = this.getControls(this.dataForm);
        this.form = this.toFormGroup(this.form, this.controls);
        this.separateField();
        if (this.isCreatePage) {
            this.setDefaultValue();
        } else {
            this.loadData(this.planningId);
        }

    }

    separateField() {
        this.listLeft = [];
        this.listRight = [];
        let controlArr: any = [];
        for (let i = 0; i < this.controls.length; i++) {
            controlArr.push(this.controls[i]);
        }
        let numSeparate = (this.controls.length - this.controls.length % 2) / 2;
        // remove field not show
        for (let i = 0; i < controlArr.length; i++) {
            if (!this.checkNotShowingField(controlArr[i].code)) {
                controlArr.splice(i, 1);
                i--;
            }
        }
        // disable & add parameters planning
        for (let i = 0; i < controlArr.length; i++) {
            if (this.disableField(controlArr[i].code)) {
                let control = this.form.get(controlArr[i].code);
                control.disable();
            }
            let objCheck = this.showDetailPlan(controlArr[i].code)
            if (objCheck.check) {
                controlArr[i].parameters = objCheck.value;
            }
        }

        for (let i = 0; i < numSeparate; i++) {
            this.listLeft.push(controlArr[i]);
        }
        for (let i = numSeparate; i < controlArr.length; i++) {
            this.listRight.push(controlArr[i]);
        }
    }

    checkNotShowingField(field: string) {
        if (this._notShowingFields.includes(field.toLowerCase())) return false;
        else return true;
    }

    disableField(field: string) {
        if (this._disableFields.includes(field)) return true;
        else return false;
    }

    showPlanning() {
    }

    showDetailPlan(field) {
        let obj = { check: false, value: '' }
        for (let check of this._showPlanning) {
            if (check.field.toLowerCase() == field.toLowerCase()) {
                obj.check = true;
                obj.value = check.value;
                break;
            }
        }
        return obj;
    }

    onChange($event, key, control) {
        this.controls.forEach(async element => {
            this.form.controls[control.code].setValue($event.target.value);
            if (element.code === "Ward" && key === "District") {
                element.options = await this.getOptions('{CatApiURL}/Ward/of/' + $event.target.value);
            }
        });
    }

    async getOptions(apiUrl: string) {
        let url = apiUrl;
        let res = [];
        if (apiUrl == "{CatApiURL}/ObjType/byObjClass/PlanningStatus?sortBy=code&sortOrder=asc&searchKey=") { // && this.planningType
            if (this.planningType.includes('MOI')) {
                url = url + 'MOI';
            } else if (this.planningType.includes('GIAITOA')) {
                url = url + 'GIAITOA';
            } else if (this.planningType.includes('NANGCAP')) {
                url = url + 'NANGCAP';
            } else if (this.planningType.includes('RAKHOIQUYHOACH')) {
                url = url + 'RAKHOIQUYHOACH';
            } else if (this.planningType.includes('CHINHTRANG')) {
                url = url + 'CHINHTRANG';
            } else if (this.planningType.includes('MORONG')) {
                url = url + 'MORONG';
            }
        }
        await this.fieldsService.getSelectboxForPopupEditor(url).toPromise().then(async rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                res = result.data;
            }
        })

        return res;
    }

    setDefaultValue() {
        this.controls.forEach(control => {
            if (control.componentUI === "Combobox(SingleChoice)") {
                this.form.controls[control.code].setValue('');
            }
        });
    }
    //#endregion dynamic form

}

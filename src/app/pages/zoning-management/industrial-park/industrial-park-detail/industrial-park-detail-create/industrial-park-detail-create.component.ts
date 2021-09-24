import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { EconomicSectorModel } from '@app/pages/category/shared/models/economic-sector.model';
import { TreeNode } from 'primeng/api';
import { EconomicSectorService } from '@app/pages/category/shared/services/economic-sector.service';
import { formatDate } from '@angular/common';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CareerModel } from '@app/pages/zoning-management/shared/models/career.model';
import { IndustrialParkDetailModel, ObjTypeModel } from '@app/pages/zoning-management/shared/models/industrial-park-detail.model';
import { IndustrialParkModel } from '@app/pages/zoning-management/shared/models/industrial-park.model';
import { IndustrialParkDetailService } from '@app/pages/zoning-management/shared/services/industrial-park-detail.service';
import { IndustrialParkService } from '@app/pages/zoning-management/shared/services/industrial-park.service';

@Component({
    selector: 'industrial-park-detail-create',
    templateUrl: './industrial-park-detail-create.component.html',
    styleUrls: ['./industrial-park-detail-create.component.scss']
})
export class IndustrialParkDetailCreateComponent implements OnInit {
    /********************************************************
    **Component chỉnh sửa phân bổ quy hoạch cụm công nghiệp**
    *********************************************************/
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(IndustrialParkDetailCreateComponent) _industrialParkDetailCreateComponent;

    @Input() indParkDetId: string;
    @Output() onClose = new EventEmitter<object>();
    @Input() industrialParkCode: string;
    @Input() typeIndPark: string;
    @Output() choseLocationIndParkDetCre = new EventEmitter<object>();

    //#region variable constant
    title: string;
    subTitle: string;
    modalType: string;

    isHidden: boolean = true;
    listDetail: IndustrialParkDetailModel

    indPark: string = ""
    isShowCreate: boolean = false;
    isShowAllotmentDetail: boolean = false;

    changePark: boolean = false;
    actionFormGroup: FormGroup;
    listDistrictCodes: DistrictModel[] = [];
    listWardCodes: WardModel[] = [];
    listParks: IndustrialParkModel[] = [];
    listTypes: ObjTypeModel[] = [];
    isCreatePage: boolean = true;
    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    treeNodes: TreeNode[] = [];
    selectedNode: TreeNode;
    careers: CareerModel[] = []
    selectedCareer: CareerModel[] = []

    type: string;
    //#endregion
    constructor(public toast: ToastrService,
        public translate: TranslateService,
        public industrialParksDetailService: IndustrialParkDetailService,
        public indService: IndustrialParkService) {
    }

    ngOnInit(): void {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            name: new FormControl('', [Validators.required]),
            districtCode: new FormControl(''),
            wardCode: new FormControl(''),
            address: new FormControl(''),
            area: new FormControl('', [Validator.FloatValidator]),
            totalInvestment: new FormControl('', [Validator.FloatValidator]),
            siteCpstCost: new FormControl('', [Validator.FloatValidator]),
            infIvmCost: new FormControl('', [Validator.FloatValidator]),
            managementModel: new FormControl(''),
            curLandUseStt: new FormControl('', [Validator.FloatValidator]),
            investmentFunds: new FormControl('', [Validator.FloatValidator]),
            economicSectors: new FormControl(''),
            note: new FormControl(''),
            createdAt: new FormControl(''),
            updatedAt: new FormControl(''),
            industrialParksCode: new FormControl(''),
            industrialParksDetailType: new FormControl(this.typeIndPark)
        });
        
        // this.getAllWard();
    }

    //#region load data & crud data
    loadData(id) {
        try {
            this.industrialParksDetailService.detailId = id
            this.industrialParksDetailService.getDetail(id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDetail = result.data;

                    if (this.listDetail['district'] != null) {
                        this.getWard(this.listDetail['district']['code'])
                    }
                    this.actionFormGroup.setValue({
                        id: this.listDetail.id,
                        code: this.listDetail.code,
                        name: this.listDetail.name,
                        districtCode: this.listDetail['district'] != null ? this.listDetail['district']['code'] : '',
                        wardCode: this.listDetail['ward'] != null ? this.listDetail['ward']['code'] : '',
                        address: this.listDetail.address == null ? '' : this.listDetail.address,
                        area: this.listDetail.area,
                        totalInvestment: this.listDetail.totalInvestment,
                        siteCpstCost: this.listDetail.siteCpstCost,
                        infIvmCost: this.listDetail.infIvmCost,
                        managementModel: this.listDetail.managementModel == null ? '' : this.listDetail.managementModel,
                        curLandUseStt: this.listDetail.curLandUseStt,
                        investmentFunds: this.listDetail.investmentFunds,
                        economicSectors: this.listDetail['economicSectors'].length != 0 ? this.listDetail['economicSectors'] : null,
                        note: this.listDetail.note == null ? '' : this.listDetail.note,
                        createdAt: this.listDetail.createdAt,
                        updatedAt: this.listDetail.updatedAt,
                        industrialParksCode: this.listDetail.industrialParksCode,
                        industrialParksDetailType: this.listDetail.type != null ? this.listDetail.type.name : null
                    });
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

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as IndustrialParkDetailModel;
        
        let districValue = {
            'code': data.districtCode
        }

        let wardValue = {
            'code': data.wardCode
        }

        let typeValue = {
            'code': this.typeIndPark
        }

        let shape: any;
        if (this.industrialParksDetailService.districtWardCoord && this.industrialParksDetailService.districtWardCoord !== null) {
            shape = {
                coordinates: [this.industrialParksDetailService.districtWardCoord[0], this.industrialParksDetailService.districtWardCoord[1]],
                type: "Point"
            }
        } else shape = null;

        const reqObjectData = {
            id: data.id ? data.id : null,
            code: data.code ? data.code : null,
            name: data.name ? data.name : null,
            district: data.districtCode ? districValue : null,
            ward: data.wardCode ? wardValue : null,
            address: data.address ? data.address : null,
            area: data.area ? data.area : null,
            totalInvestment: data.totalInvestment ? data.totalInvestment : null,
            siteCpstCost: data.siteCpstCost ? data.siteCpstCost : null,
            infIvmCost: data.infIvmCost ? data.infIvmCost : null,
            managementModel: data.managementModel ? data.managementModel : null,
            curLandUseStt: data.curLandUseStt ? data.curLandUseStt : null,
            investmentFunds: data.investmentFunds ? data.investmentFunds : null,
            economicSectors: this.selectedCareer != [] ? this.selectedCareer : null,
            note: data.note ? data.note : null,
            createdAt: data.createdAt ? data.createdAt : null,
            updatedAt: data.updatedAt ? data.updatedAt : null,
            industrialParksCode: data.industrialParksCode ? data.industrialParksCode : null,
            type: data.industrialParksDetailType ? typeValue : null,
            shape: shape
        }
        if (data.id.toString() === '' || data.id == null) {
            // Tạo mới
            data.createdAt = formatDate(new Date().toISOString(), 'yyyy-MM-dd HH:mm:ss', 'en-US')
            try {
                this.industrialParksDetailService.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));
                        this.close()
                    } else {
                        this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        } else {
            // Cập nhật
            data.updatedAt = formatDate(new Date().toISOString(), 'yyyy-MM-dd HH:mm:ss', 'en-US')
            try {
                this.industrialParksDetailService.update(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));

                        this.close()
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
    }

    back() {
        this.close()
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
        return this.actionFormGroup.get('name')
    }

    get districtCode() {
        return this.actionFormGroup.get('districtCode')
    }

    get wardCode() {
        return this.actionFormGroup.get('wardCode')
    }

    get address() {
        return this.actionFormGroup.get('address')
    }

    get area() {
        return this.actionFormGroup.get('area')
    }

    get totalInvestment() {
        return this.actionFormGroup.get('totalInvestment')
    }

    get siteCpstCost() {
        return this.actionFormGroup.get('siteCpstCost')
    }

    get infIvmCost() {
        return this.actionFormGroup.get('infIvmCost')
    }

    get managementModel() {
        return this.actionFormGroup.get('managementModel')
    }

    get curLandUseStt() {
        return this.actionFormGroup.get('curLandUseStt')
    }

    get numOfUpgIndPark() {
        return this.actionFormGroup.get('numOfUpgIndPark')
    }

    get investmentFunds() {
        return this.actionFormGroup.get('investmentFunds')
    }

    get economicSectors() {
        return this.actionFormGroup.get('economicSectors')
    }

    get createdAt() {
        return this.actionFormGroup.get('createdAt')
    }

    get updatedAt() {
        return this.actionFormGroup.get('updatedAt')
    }

    get industrialParksCode() {
        return this.actionFormGroup.get('industrialParksCode')
    }

    get industrialParksDetailType() {
        return this.actionFormGroup.get('industrialParksDetailType')
    }

    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }
    //#endregion

    //#region event emitter
    open() {
        this.selectedCareer = []
        this.type = this.typeIndPark
        this.isHidden = false;
        this.getDistrict();
        // Thông tin quy hoạch
        // this.getIndPark();
        // Loại phân bổ
        this.getObjTypeByObjClass('IndustrialParksType', this.typeIndPark);
        // Ngành nghề
        this.getCareers();
    }

    close() {
        this.isHidden = true;
        this.actionFormGroup.reset()
        this.actionFormGroup.setValue({
            id: '',
            code: '',
            name: '',
            districtCode: '',
            wardCode: '',
            address: '',
            area: '',
            totalInvestment: '',
            siteCpstCost: '',
            infIvmCost: '',
            managementModel: '',
            curLandUseStt: '',
            investmentFunds: '',
            economicSectors: '',
            note: '',
            createdAt: '',
            updatedAt: '',
            industrialParksCode: '',
            industrialParksDetailType: ''
        })
        this.listWardCodes = [];
        this.listDistrictCodes = []
        this.listDetail = null
        this.industrialParksDetailService.districtWardCoord = null;
        this.onClose.emit();
    }

    async unHide() {
        this.isHidden = false;
        if (this.industrialParksDetailService.detailId != "") {
            this.getDistrict();
            // Ngành nghề
            this.getCareers();
            
            await this.loadDataAfterPopupWard(this.industrialParksDetailService.detailId)
            this.isCreatePage = false;
            this.typeIndPark = this.listDetail.type.code
            this.industrialParkCode = this.listDetail.industrialParksCode
        }
        else {
            this.isCreatePage = true
            this.actionFormGroup.patchValue({
                "districtCode": this.industrialParksDetailService.districtCode,
                "wardCode": this.industrialParksDetailService.wardCode
            });
        }
        this.getWard(this.industrialParksDetailService.districtCode);
    }
    //#endregion

    // LẤY QUẬN/HUYỆN
    getDistrict() {
        try {
            this.industrialParksDetailService.getDistrict().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDistrictCodes = result.data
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

    // LẤY PHƯỜNG/XÃ
    getWard(districtCode: any) {
        if (districtCode) {
            try {
                this.industrialParksDetailService.getWard(districtCode).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.listWardCodes = result.data;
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
    }

    getAllWard() {
        try {
            this.industrialParksDetailService.getWardByProvice(74).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listWardCodes = result.data;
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

    getObjTypeByObjClass(type: string, typeDetail: string){
        try {
            this.industrialParksDetailService.getIndParkDetailTypeByObjClass(type).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data
                    this.listTypes = this.listTypes.filter(t => t.code == typeDetail)
                    this.type = Object.assign({}, ...this.listTypes).name


                    if (this.indParkDetId == "" || this.indParkDetId === undefined) {
                        this.actionFormGroup.patchValue({
                            industrialParksCode: this.industrialParkCode,
                            industrialParksDetailType: this.type
                        })
                        this.isCreatePage = true
                    }
                    else {
                        this.loadData(this.indParkDetId);
                        this.isCreatePage = false
                    }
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

    getCareers() {
        try {
            this.indService.getCareers('name', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0){
                    this.careers = result.data
                }
                else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    openChoseLocation() {
        this.choseLocationIndParkDetCre.emit({});
        this.isHidden = true;
    }

    async loadDataAfterPopupWard(id) {
        try {
            await this.industrialParksDetailService.getDetail(id).toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDetail = result.data;

                    this.actionFormGroup.setValue({
                        id: this.listDetail.id,
                        code: this.listDetail.code,
                        name: this.listDetail.name,
                        districtCode: this.industrialParksDetailService.districtCode,
                        wardCode: this.industrialParksDetailService.wardCode,
                        address: this.listDetail.address == null ? '' : this.listDetail.address,
                        area: this.listDetail.area,
                        totalInvestment: this.listDetail.totalInvestment,
                        siteCpstCost: this.listDetail.siteCpstCost,
                        infIvmCost: this.listDetail.infIvmCost,
                        managementModel: this.listDetail.managementModel == null ? '' : this.listDetail.managementModel,
                        curLandUseStt: this.listDetail.curLandUseStt,
                        investmentFunds: this.listDetail.investmentFunds,
                        economicSectors: this.listDetail['economicSectors'].length != 0 ? this.listDetail['economicSectors'] : null,
                        note: this.listDetail.note == null ? '' : this.listDetail.note,
                        createdAt: this.listDetail.createdAt,
                        updatedAt: this.listDetail.updatedAt,
                        industrialParksCode: this.listDetail.industrialParksCode,
                        industrialParksDetailType: this.listDetail.type != null ? this.listDetail.type.name : null
                    });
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
}

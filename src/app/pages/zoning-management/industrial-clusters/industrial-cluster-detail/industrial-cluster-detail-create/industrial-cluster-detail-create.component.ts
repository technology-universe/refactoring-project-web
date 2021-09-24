import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { IndustrialClustersDetailService } from '../../../shared/services/industrial-clusters-detail.service';
import { IndustrialClustersModel } from '../../../shared/models/industrial-clusters.model';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { IndustrialClusterDetailModel, ObjTypeModel } from '@app/pages/zoning-management/shared/models/industrial-clusters-detail.model';
import { EconomicSectorModel } from '@app/pages/category/shared/models/economic-sector.model';
import { TreeNode } from 'primeng/api';
import { EconomicSectorService } from '@app/pages/category/shared/services/economic-sector.service';
import { formatDate } from '@angular/common';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { IndustrialClustersService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { CareerModel } from '@app/pages/zoning-management/shared/models/career.model';

@Component({
    selector: 'industrial-cluster-detail-create',
    templateUrl: './industrial-cluster-detail-create.component.html',
    styleUrls: ['./industrial-cluster-detail-create.component.scss']
})
export class IndustrialClusterDetailCreateComponent implements OnInit {
    /********************************************************
    **Component chỉnh sửa phân bổ quy hoạch cụm công nghiệp**
    *********************************************************/
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    @ViewChild(ConfirmModalComponent) deleteModal;

    @Input() indCltDetId: string;
    @Output() onClose = new EventEmitter<object>();
    @Input() industrialClusterCode: string;
    @Input() typeIndClt: string;
    @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

    //#region variable constant
    title: string;
    subTitle: string;
    modalType: string;

    isHidden: boolean = true;
    listDetail: IndustrialClusterDetailModel

    indCluster: string = ""
    isShowCreate: boolean = false;
    isShowAllotmentDetail: boolean = false;

    changeCluster: boolean = false;
    actionFormGroup: FormGroup;
    listDistrictCodes: DistrictModel[] = [];
    listWardCodes: WardModel[] = [];
    listClusters: IndustrialClustersModel[] = [];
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
        public industrialClustersDetailService: IndustrialClustersDetailService,
        public indService: IndustrialClustersService) {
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
            industrialClustersCode: new FormControl(''),
            industrialClustersDetailType: new FormControl(this.typeIndClt)
        });
        
        // this.getAllWard();
    }

    //#region load data & crud data
    loadData(id) {
        try {
            this.industrialClustersDetailService.getDetail(id).subscribe(rs => {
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
                        industrialClustersCode: this.listDetail.industrialClustersCode,
                        industrialClustersDetailType: this.listDetail.type != null ? this.listDetail.type.name : null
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
        let data = form as IndustrialClusterDetailModel;
        
        let districValue = {
            'code': data.districtCode
        }

        let wardValue = {
            'code': data.wardCode
        }

        let typeValue = {
            'code': this.typeIndClt
        }

        let shape: any;
        if (this.industrialClustersDetailService.districtWardCoord && this.industrialClustersDetailService.districtWardCoord !== null) {
            shape = {
                coordinates: [this.industrialClustersDetailService.districtWardCoord[0], this.industrialClustersDetailService.districtWardCoord[1]],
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
            industrialClustersCode: data.industrialClustersCode ? data.industrialClustersCode : null,
            type: data.industrialClustersDetailType ? typeValue : null,
            shape: shape
        }
        if (data.id.toString() === '' || data.id == null) {
            // Tạo mới
            data.createdAt = formatDate(new Date().toISOString(), 'yyyy-MM-dd HH:mm:ss', 'en-US')
            try {
                this.industrialClustersDetailService.create(reqObjectData).subscribe(rs => {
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
                this.industrialClustersDetailService.update(reqObjectData).subscribe(rs => {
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

    get numOfUpgIndClt() {
        return this.actionFormGroup.get('numOfUpgIndClt')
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

    get industrialClustersCode() {
        return this.actionFormGroup.get('industrialClustersCode')
    }

    get industrialClustersDetailType() {
        return this.actionFormGroup.get('industrialClustersDetailType')
    }

    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }
    //#endregion

    //#region event emitter
    open() {
        this.industrialClustersDetailService.detailId = this.indCltDetId
        this.selectedCareer = []
        this.type = this.typeIndClt
        this.isHidden = false;
        this.getDistrict();
        // Thông tin quy hoạch
        // this.getIndCluster();
        // Loại phân bổ
        this.getObjTypeByObjClass('IndustrialClustersType', this.typeIndClt);
        // Ngành nghề
        this.getCareers();
    }

    close() {
        this.industrialClustersDetailService.detailId = ''
        this.isHidden = true;
        // this.actionFormGroup.reset()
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
            industrialClustersCode: '',
            industrialClustersDetailType: ''
        })
        this.listWardCodes = [];
        this.listDistrictCodes = []
        this.listDetail = null
        this.industrialClustersDetailService.districtWardCoord = null;
        this.onClose.emit();
    }

    async unHide() {
        this.isHidden = false;
        if (this.industrialClustersDetailService.detailId != "") {
            this.getDistrict();
            // Ngành nghề
            this.getCareers();
            
            await this.loadDataAfterPopupWard(this.industrialClustersDetailService.detailId)
            this.isCreatePage = false;
            this.typeIndClt = this.listDetail.type.code
            this.industrialClusterCode = this.listDetail.industrialClustersCode
        }
        else {
            this.isCreatePage = true
            this.actionFormGroup.patchValue({
                "districtCode": this.industrialClustersDetailService.districtCode,
                "wardCode": this.industrialClustersDetailService.wardCode
            });
        }
        this.getWard(this.industrialClustersDetailService.districtCode);
    }
    //#endregion

    // LẤY QUẬN/HUYỆN
    getDistrict() {
        try {
            this.industrialClustersDetailService.getDistrict().subscribe(rs => {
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
                this.industrialClustersDetailService.getWard(districtCode).subscribe(rs => {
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
            this.industrialClustersDetailService.getWardByProvice(74).subscribe(rs => {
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
            this.industrialClustersDetailService.getIndClusterDetailTypeByObjClass(type).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data
                    this.listTypes = this.listTypes.filter(t => t.code == typeDetail)
                    this.type = Object.assign({}, ...this.listTypes).name


                    if (this.indCltDetId == "" || this.indCltDetId === undefined) {
                        this.actionFormGroup.patchValue({
                            industrialClustersCode: this.industrialClusterCode,
                            industrialClustersDetailType: this.type
                        })
                        this.isCreatePage = true
                    }
                    else {
                        this.loadData(this.indCltDetId);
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
        this.choseLocationIndCltDetCre.emit({});
        this.isHidden = true;
        this.industrialClustersDetailService.detailFormGroup = this.actionFormGroup;
        this.industrialClustersDetailService.typeIndClt = this.typeIndClt;
    }

    async loadDataAfterPopupWard(id) {
        try {
            await this.industrialClustersDetailService.getDetail(id).toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDetail = result.data;

                    this.actionFormGroup.setValue({
                        id: this.listDetail.id,
                        code: this.listDetail.code,
                        name: this.listDetail.name,
                        districtCode: this.industrialClustersDetailService.districtCode,
                        wardCode: this.industrialClustersDetailService.wardCode,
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
                        industrialClustersCode: this.listDetail.industrialClustersCode,
                        industrialClustersDetailType: this.listDetail.type != null ? this.listDetail.type.name : null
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

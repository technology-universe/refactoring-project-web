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

@Component({
  selector: 'lpg-detail-create',
  templateUrl: './lpg-detail-create.component.html',
  styleUrls: ['./lpg-detail-create.component.scss']
})
export class LpgDetailCreateComponent implements OnInit {

  /********************************
    **Component chỉnh sửa phân bổ quy hoạch lpg*
    ********************************/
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
    listEconomicCodes = [];
    isCreatePage: boolean = true;
    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    treeNodes: TreeNode[] = [];
    selectedNode: TreeNode;
    listEconomicNames = [];
    //#endregion
    constructor(public toast: ToastrService,
        public translate: TranslateService,
        public industrialClustersDetailService: IndustrialClustersDetailService,
        public serviceEco: EconomicSectorService) {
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
            stationType: new FormControl(''),
            capacity: new FormControl('', [Validator.FloatValidator]),
            note: new FormControl(''),
            createdAt: new FormControl(''),
            updatedAt: new FormControl(''),
            industrialClustersCode: new FormControl(''),
            industrialClustersDetailType: new FormControl('')
        });

    }

    //#region load data & crud data
    loadData(id) {
      
    }

    submit() {
        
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

    get stationType() {
        return this.actionFormGroup.get('stationType')
    }

    get capacity() {
        return this.actionFormGroup.get('capacity')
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
        this.isHidden = false;
        // Quận/huyện
        this.getDistrict()
        // Thông tin quy hoạch
        this.getIndCluster()
        // Loại phân bổ
        this.getIndClusterDetailType()
        // Ngành nghề
        this.loadNodes()
        //
        if (this.indCltDetId == "" || this.indCltDetId === undefined) {
            this.actionFormGroup.patchValue({
                industrialClustersCode: this.industrialClusterCode,
                industrialClustersDetailType: this.typeIndClt
            })
            this.isCreatePage = true
        }
        else {
            this.loadData(this.indCltDetId);
            this.isCreatePage = false
        }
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
            capacity: '',
            economicSectors: '',
            note: '',
            createdAt: '',
            updatedAt: '',
            industrialClustersCode: '',
            industrialClustersDetailType: ''
        })
        this.listEconomicCodes = [];
        this.listEconomicNames = [];
        this.listWardCodes = [];
        this.listDistrictCodes = []
        this.listDetail = null
        this.industrialClustersDetailService.districtWardCoord = null;
        this.onClose.emit();
    }

    unHide() {
        this.isHidden = false;
        this.industrialClustersDetailService.districtCode;
        this.actionFormGroup.patchValue({
            "districtCode": this.industrialClustersDetailService.districtCode
        });
        this.getWard(this.industrialClustersDetailService.districtCode, this.industrialClustersDetailService.wardCode);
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
    getWard(districtCode: any, wardCode?: any) {
        if (districtCode) {
            try {
                this.industrialClustersDetailService.getWard(districtCode).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.listWardCodes = result.data
                        if (wardCode !== "" && wardCode) {
                            this.actionFormGroup.patchValue({
                                "wardCode": this.industrialClustersDetailService.wardCode
                            });
                        }
                        console.log({getWardcode: this.wardCode.value});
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
    // lẤY MÃ THÔNG TIN CCN
    getIndCluster() {
        try {
            this.industrialClustersDetailService.getIndCluster().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listClusters = result.data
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

    // LẤY LOAI PHÂN BỔ
    getIndClusterDetailType() {
        try {
            this.industrialClustersDetailService.getIndClusterDetailType().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data
                    this.listTypes = this.listTypes.filter(t => t.objClass == 'IndustrialClustersType')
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

    // NGÀNH NGHỀ KINH DOANH
    // DropDown Tree
    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            leaf: false,
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
            }
        }
        return newNode;
    }

    loadNodes() {
        this.loading = true;
        this.hideTree = true;
        try {
            this.serviceEco.getByParentCode("0").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let ecoms: EconomicSectorModel[] = result.data;

                    for (let ecom of ecoms) {
                        treeNodes.push(this.json2TreeNode(ecom));
                    }

                    this.treeNodes = treeNodes;
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })

        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loading = false;
    }

    onNodeExpand(event) {
        const node = event.node;

        try {
            this.serviceEco.getByParentCode(node.data.code).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    node.children = [];
                    let ecoms: EconomicSectorModel[] = result.data;

                    for (let ecom of ecoms) {
                        node.children.push(this.json2TreeNode(ecom));
                    }

                    this.treeNodes = [...this.treeNodes];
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

    onNodeSelect(event) {
        if (this.listDetail != null) {
            let listEco = this.listDetail['economicSectors']
            // let eco = ''
            if (listEco.length > 0) {
                for (let i = 0; i < listEco.length; i++) {
                    this.listEconomicNames.push(listEco[i]['name'])
                    this.listEconomicCodes.push(listEco[i]['code'])
                }
            }
        }

        this.listEconomicNames.push(event.node.data.name)
        this.actionFormGroup.patchValue({
            "economicSectors": this.listEconomicNames
        });
        this.listEconomicCodes.push(event.node.data.code)
        this.hideTree = true;
    }

    onNodeUnselect(event) {
        this.deleteNodeSelect();
    }

    deleteNodeSelect() {
        this.actionFormGroup.patchValue({
            "economicSectors": null
        });
        this.hideTree = true;
        this.selectedNode = null;
        this.listEconomicCodes = [];
        this.listEconomicNames = [];
        this.listDetail = null
    }

    openChoseLocation() {
        this.choseLocationIndCltDetCre.emit({});
        this.isHidden = true;
    }

}

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { IndustrialClustersService } from '../../shared/services/industrial-clusters.service';
import { IndustrialClustersModel } from '../../shared/models/industrial-clusters.model';
import { LpgDetailComponent } from '../lpg-detail/lpg-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { TreeNode } from 'primeng/api';
import { EconomicSectorModel } from '@app/pages/category/shared/models/economic-sector.model';
import { EconomicSectorService } from '@app/pages/category/shared/services/economic-sector.service';

@Component({
  selector: 'lpg-create',
  templateUrl: './lpg-create.component.html',
  styleUrls: ['./lpg-create.component.scss']
})
export class LpgCreateComponent implements OnInit {

 /********************************
    **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
    ********************************/
    @ViewChild(LpgDetailComponent) _lpgDetail;
    @Input() indCltCode: string;
    @Input() passStageCode: string;
    @Input() modeView: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndCltCre = new EventEmitter<object>();

    //#region variable constant
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    indClusterDetail: IndustrialClustersModel;
    isHidden: boolean = true;
    isShowIndCltDet: boolean = false;
    industrialClusterCode: string = "";
    typeIndClt: string = "";

    liststageCodes: StageModel[] = []
    isDisabledButton: boolean = false

    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    treeNodes: TreeNode[] = [];
    selectedNode: TreeNode;
    listEconomicNames = []
    listEconomicCodes = []
    //#endregion

    constructor(public service: IndustrialClustersService, public toast: ToastrService, 
                public activatedRoute: ActivatedRoute, public translate: TranslateService,
                private stageService: StageService, public serviceEco: EconomicSectorService) {
    }

    ngOnInit(): void {
        this.initFormGroup();
    }

    //#region validate form group
    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('code');
    }

    get stageCode() {
        return this.actionFormGroup.get('stageCode')
    }

    get attachedFile() {
        return this.actionFormGroup.get('attachedFile');
    }

    get numOfWarehouse() {
        return this.actionFormGroup.get('numOfWarehouse');
    }

    get totalCapacityWarehouse() {
        return this.actionFormGroup.get('totalCapacityWarehouse')
    }

    get landAreaWarehouse() {
        return this.actionFormGroup.get('landAreaWarehouse')
    }

    get capitalWarehouse() {
        return this.actionFormGroup.get('capitalWarehouse')
    }

    get planningWarehouse() {
        return this.actionFormGroup.get('planningWarehouse')
    }

    get numOfFillingStation() {
        return this.actionFormGroup.get('numOfFillingStation')
    }

    get landAreaFillStation() {
        return this.actionFormGroup.get('landAreaFillStation')
    }

    get capitalFillStation() {
        return this.actionFormGroup.get('capitalFillStation')
    }

    get numOfFinishedProduct() {
        return this.actionFormGroup.get('numOfFinishedProduct');
    }

    get totalCapacityFinishedProduct() {
        return this.actionFormGroup.get('totalCapacityFinishedProduct')
    }

    get landAreaFinishedProduct() {
        return this.actionFormGroup.get('landAreaFinishedProduct')
    }

    get capitalFinishedProduct() {
        return this.actionFormGroup.get('capitalFinishedProduct')
    }

    get planningFinishedProduct() {
        return this.actionFormGroup.get('planningFinishedProduct')
    }

    get numOfFeedStation() {
        return this.actionFormGroup.get('numOfFeedStation');
    }

    get totalCapacityFeedStation() {
        return this.actionFormGroup.get('totalCapacityFeedStation')
    }

    get landAreaFeedStation() {
        return this.actionFormGroup.get('landAreaFeedStation')
    }

    get capitalFeedStation() {
        return this.actionFormGroup.get('capitalFeedStation')
    }

    get planningFeedStation() {
        return this.actionFormGroup.get('planningFeedStation')
    }

    get numOfCarStation() {
        return this.actionFormGroup.get('numOfCarStation');
    }

    get totalCapacityCarStation() {
        return this.actionFormGroup.get('totalCapacityCarStation')
    }

    get landAreaCarStation() {
        return this.actionFormGroup.get('landAreaCarStation')
    }

    get capitalCarStation() {
        return this.actionFormGroup.get('capitalCarStation')
    }

    get planningCarStation() {
        return this.actionFormGroup.get('planningCarStation')
    }
    
    get gasStation() { 
        return this.actionFormGroup.get('gasStation')
    }

    get landAreaGasStation() {
        return this.actionFormGroup.get('landAreaGasStation')
    }

    get capitalGasStation() {
        return this.actionFormGroup.get('capitalGasStation')
    }

    get radius() {
        return this.actionFormGroup.get('radius')
    }

    get people() {
        return this.actionFormGroup.get('people')
    }

    get density() {
        return this.actionFormGroup.get('density')
    }

    get destroyedShop() {
        return this.actionFormGroup.get('destroyedShop')
    }

    get planShop() {
        return this.actionFormGroup.get('planShop')
    }
    
    get distance() {
        return this.actionFormGroup.get('distance')
    }

    get isActive() {
        return this.actionFormGroup.get('isActive')
    }

    get createdAt() {
        return this.actionFormGroup.get('createdAt')
    }

    get updatedAt() {
        return this.actionFormGroup.get('updatedAt')
    }
    

    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }
    //#endregion

    //#region load data & crud data
    loadData() {
        // try {
        //     this.service.getDetail(this.indCltCode).subscribe(rs => {
        //         let result = rs as ApiReturnModel;
        //         if (result.code == 0) {
        //             this.indClusterDetail = result.data;

        //             let listEco = this.indClusterDetail['economicSectors']
        //             let eco = ''
        //             if (listEco.length > 0) {
        //                 for (let i = 0; i < listEco.length; i++) {
        //                     if (i == listEco.length - 1) {
        //                         eco = eco + listEco[i]['name']
        //                     }
        //                     else {
        //                         eco = eco + listEco[i]['name'] + ','
        //                     }
        //                 }
        //             }

        //             this.actionFormGroup.setValue({
        //                 'id': this.indClusterDetail.id,
        //                 'code': this.indClusterDetail.code,
        //                 'stageCode': this.indClusterDetail.stageCode,
        //                 'attachedFile': this.indClusterDetail.attachedFile,
        //                 'numOfWarehouse': this.indClusterDetail.numOfWarehouse,
        //                 'capitalWarehouse': this.indClusterDetail.capitalWarehouse,
        //                 'landAreaFillStation': this.indClusterDetail.landAreaFillStation,
        //                 'fillRate': this.indClusterDetail.fillRate,
        //                 // 'priIndustry': this.indClusterDetail.priIndustry,
        //                 'planningWarehouse': this.indClusterDetail.planningWarehouse,
        //                 'maxAreaAftExp': this.indClusterDetail.maxAreaAftExp,
        //                 'landAreaWarehouse': this.indClusterDetail.landAreaWarehouse,
        //                 'totalCapacityWarehouse': this.indClusterDetail.totalCapacityWarehouse,
        //                 'siteCpstCost': this.indClusterDetail.siteCpstCost,
        //                 'infIvmCost': this.indClusterDetail.infIvmCost,
        //                 'infIvmCostOutSide': this.indClusterDetail.infIvmCostOutSide,
        //                 'upgIndCltCost': this.indClusterDetail.upgIndCltCost,
        //                 'isActive': this.indClusterDetail.isActive == '1' ? true : false,
        //                 'createdAt': this.indClusterDetail.createdAt,
        //                 'updatedAt': this.indClusterDetail.updatedAt,
        //                 economicSectors: this.indClusterDetail['economicSectors'].length != 0 ? eco : null,
        //             });

        //         } else {
        //             this.toast.error(result.message);
        //         }
        //     }, error => {
        //         this.toast.error(error.statusText);
        //     })
        // } catch (error) {
        //     this.toast.error(error.statusText);
        // }
    }

    initFormGroup() {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            stageCode: new FormControl('', [Validators.required]),
            attachedFile: new FormControl('', [Validator.FloatValidator]),
            numOfWarehouse: new FormControl('', [Validator.IntegerValidator]),
            totalCapacityWarehouse: new FormControl('', [Validator.FloatValidator]),
            landAreaWarehouse: new FormControl('', [Validator.FloatValidator]),
            capitalWarehouse: new FormControl('', [Validator.FloatValidator]),
            planningWarehouse: new FormControl('', [Validator.IntegerValidator]),
            numOfFillingStation: new FormControl('', [Validator.IntegerValidator]),
            landAreaFillStation: new FormControl('', [Validator.FloatValidator]),
            capitalFillStation: new FormControl('', [Validator.FloatValidator]),
            numOfFinishedProduct: new FormControl('', [Validator.IntegerValidator]),
            totalCapacityFinishedProduct: new FormControl('', [Validator.FloatValidator]),
            landAreaFinishedProduct: new FormControl('', [Validator.FloatValidator]),
            capitalFinishedProduct: new FormControl('', [Validator.FloatValidator]),
            planningFinishedProduct: new FormControl('', [Validator.IntegerValidator]),
            numOfFeedStation: new FormControl('', [Validator.IntegerValidator]),
            totalCapacityFeedStation: new FormControl('', [Validator.FloatValidator]),
            landAreaFeedStation: new FormControl('', [Validator.FloatValidator]),
            capitalFeedStation: new FormControl('', [Validator.FloatValidator]),
            planningFeedStation: new FormControl('', [Validator.IntegerValidator]),
            numOfCarStation: new FormControl('', [Validator.IntegerValidator]),
            totalCapacityCarStation: new FormControl('', [Validator.FloatValidator]),
            landAreaCarStation: new FormControl('', [Validator.FloatValidator]),
            capitalCarStation: new FormControl('', [Validator.FloatValidator]),
            planningCarStation: new FormControl('', [Validator.IntegerValidator]),
            gasStation: new FormControl('', [Validator.IntegerValidator]),
            landAreaGasStation: new FormControl('', [Validator.FloatValidator]),
            capitalGasStation: new FormControl('', [Validator.FloatValidator]),
            radius: new FormControl('', [Validator.FloatValidator]),
            people: new FormControl('', [Validator.IntegerValidator]),
            density: new FormControl('', [Validator.IntegerValidator]),
            destroyedShop: new FormControl('', [Validator.IntegerValidator]),
            planShop: new FormControl('', [Validator.IntegerValidator]),
            distance: new FormControl('', [Validator.FloatValidator]),


            
            isActive: new FormControl('', [Validators.required]),
            createdAt: new FormControl(''),
            updatedAt: new FormControl('')
        });
    }

    back() {
        this.close()
    }

    submit() {
        // const form = this.actionFormGroup.value;
        // let data = form as IndustrialClustersModel;

        // let ecoValue = []
        // this.listEconomicCodes.forEach(element => {
        //     ecoValue.push({
        //         'code': element
        //     })
        // });

        // const reqObjectData = {
        //     'id': data.id ? data.id : null,
        //     'code': data.code,
        //     'stageCode': data.stageCode,
        //     'attachedFile': data.attachedFile ? data.attachedFile : null,
        //     'numOfWarehouse': data.numOfWarehouse ? data.numOfWarehouse : null,
        //     'capitalWarehouse': data.capitalWarehouse ? data.capitalWarehouse : null,
        //     'landAreaFillStation': data.landAreaFillStation ? data.landAreaFillStation : null,
        //     'fillRate': data.fillRate ? data.fillRate : null,
        //     'priIndustry': data.priIndustry ? data.priIndustry : null,
        //     'planningWarehouse': data.planningWarehouse ? data.planningWarehouse : null,
        //     'maxAreaAftExp': data.maxAreaAftExp ? data.maxAreaAftExp : null,
        //     'landAreaWarehouse': data.landAreaWarehouse ? data.landAreaWarehouse : null,
        //     'totalCapacityWarehouse': data.totalCapacityWarehouse ? data.totalCapacityWarehouse : null,
        //     'siteCpstCost': data.siteCpstCost ? data.siteCpstCost : null,
        //     'infIvmCost': data.infIvmCost ? data.infIvmCost : null,
        //     'infIvmCostOutSide': data.infIvmCostOutSide ? data.infIvmCostOutSide : null,
        //     'upgIndCltCost': data.upgIndCltCost ? data.upgIndCltCost : null,
        //     "isActive": data.isActive ? "1" : "0",
        //     'createdAt': data.createdAt ? data.createdAt : null,
        //     'updatedAt': data.updatedAt ? data.updatedAt : null,
        //     economicSectors: this.listEconomicCodes.length > 0 ? ecoValue : null,
        // }
        // if (data.id.toString() === '') {
        //     // Tạo mới
        //     try {
        //         this.service.create(reqObjectData).subscribe(rs => {
        //             let result = rs as ApiReturnModel;
        //             if (result.code == 0) {
        //                 this.toast.success(this.translate.instant("create-success"));
        //                 this.close()
        //             } else {
        //                 this.toast.error(result.message);
        //             }
        //         }, error => {
        //             this.toast.error(error.statusText);
        //         })
        //     } catch (error) {
        //         this.toast.error(error.statusText);
        //     }
        // } else {
        //     // Cập nhật
        //     try {
        //         this.service.update(reqObjectData).subscribe(rs => {
        //             let result = rs as ApiReturnModel;
        //             if (result.code == 0) {
        //                 this.toast.success(this.translate.instant("update-success"));

        //                 this.close()
        //             } else {
        //                 this.toast.error(result.message);
        //             }
        //         }, error => {
        //             this.toast.error(error.statusText);
        //         })
        //     } catch (error) {
        //         this.toast.error(error.statusText);
        //     }
        // }
    }
    //#endregion

    //#region event emitter
    open() {
        this.isHidden = false;
        this.initFormGroup();
        // ngành nghề
        this.loadNodes();
        this.getStage()
        if (this.indCltCode !== "") {
            this.isCreatePage = false;
            this.loadData();
        } else {
            this.isCreatePage = true;
            this.isDisabledButton = true;
            this.actionFormGroup.patchValue({
                stageCode: this.passStageCode
            })
        }
    }

    close() {
        this.isHidden = true;
        // reset value
        this.indClusterDetail = null
        this.liststageCodes = []
        this.isDisabledButton = false;
        //
        this.onClose.emit();
    }

    choseLocation() {
        this.choseLocationIndCltCre.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._lpgDetail.unHide();
    }
    //#endregion

    //#region industrial cluster detail
    openLPGDetail(type: string) {
        if (!this.isShowIndCltDet) {
            // this.industrialClusterCode = this.indClusterDetail.code;
            // this._lpgDetail.industrialClusterCode = this.industrialClusterCode;
            // this._lpgDetail.typeIndClt = type;
            this._lpgDetail.open();
            this.isShowIndCltDet = !this.isShowIndCltDet;
        }
        else this._lpgDetail.close();
    }

    closeLPGDetail() {
        this.isShowIndCltDet = false;
        // this.searchData(this.sortBy, this.sortOrder, this.stageCodeValue);
    }
    //#endregion

    //#region primary industry
    openPriIndustry() {
        console.log('openPriIndustry open');
    }
    //#endregion

    changeActive() {
        if (this.actionFormGroup.get('isActive').value === 1) {
            this.actionFormGroup.patchValue({
                isActive: 1,
            });
        } else {
            this.actionFormGroup.patchValue({
                isActive: 0,
            });
        }
    }

    getStage() {
        try {
            this.stageService.getList('name', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0){
                    this.liststageCodes = result.data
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
        if (this.indClusterDetail != null) {
            let listEco = this.indClusterDetail['economicSectors']
            let eco = ''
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
        this.indClusterDetail = null
    }

}

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { IndustrialClustersService } from '../../shared/services/industrial-clusters.service';
import { IndustrialClustersModel } from '../../shared/models/industrial-clusters.model';
import { PetrolDetailComponent } from '../petrol-detail/petrol-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { TreeNode } from 'primeng/api';
import { EconomicSectorModel } from '@app/pages/category/shared/models/economic-sector.model';
import { EconomicSectorService } from '@app/pages/category/shared/services/economic-sector.service';

@Component({
  selector: 'petrol-create',
  templateUrl: './petrol-create.component.html',
  styleUrls: ['./petrol-create.component.scss']
})
export class PetrolCreateComponent implements OnInit {

  /********************************
    **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
    ********************************/
    @ViewChild(PetrolDetailComponent) _petrolDetail;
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

    get OutOfRanProDis() {
        return this.actionFormGroup.get('OutOfRanProDis');
    }

    get PointViewObsDis() {
        return this.actionFormGroup.get('PointViewObsDis')
    }

    get CrowPlaDis() {
        return this.actionFormGroup.get('CrowPlaDis')
    }

    get FamPlaDis() {
        return this.actionFormGroup.get('FamPlaDis')
    }

    get DisBet2Store() {
        return this.actionFormGroup.get('DisBet2Store')
    }

    get RoofHeight() {
        return this.actionFormGroup.get('RoofHeight')
    }

    get NumOfNewStore() {
        return this.actionFormGroup.get('NumOfNewStore')
    }

    get NumOfNewStorage() {
        return this.actionFormGroup.get('NumOfNewStorage')
    }

    get TotalNewStorageCap() {
        return this.actionFormGroup.get('TotalNewStorageCap')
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
        
    }

    initFormGroup() {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            stageCode: new FormControl('', [Validators.required]),
            attachedFile: new FormControl('', [Validator.FloatValidator]),
            OutOfRanProDis: new FormControl('', [Validator.FloatValidator]),
            PointViewObsDis: new FormControl('', [Validator.FloatValidator]),
            CrowPlaDis: new FormControl('', [Validator.FloatValidator]),
            FamPlaDis: new FormControl('', [Validator.FloatValidator]),
            DisBet2Store: new FormControl('', [Validator.FloatValidator]),
            RoofHeight: new FormControl('', [Validator.FloatValidator]),
            NumOfNewStore: new FormControl('', [Validator.IntegerValidator]),
            NumOfNewStorage: new FormControl('', [Validator.IntegerValidator]),
            TotalNewStorageCap: new FormControl('', [Validator.IntegerValidator]),
            isActive: new FormControl('', [Validators.required]),
            createdAt: new FormControl(''),
            updatedAt: new FormControl('')
        });
    }

    back() {
        this.close()
    }

    submit() {
        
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
        this._petrolDetail.unHide();
    }
    //#endregion

    //#region industrial cluster detail
    openIndustrialClusterDetail(type: string) {
        if (!this.isShowIndCltDet) {
            // this.industrialClusterCode = this.indClusterDetail.code;
            // this._petrolDetail.industrialClusterCode = this.industrialClusterCode;
            // this._petrolDetail.typeIndClt = type;
            this._petrolDetail.open();
            this.isShowIndCltDet = !this.isShowIndCltDet;
        }
        else this._petrolDetail.close();
    }

    closeIndustrialClusterDetail() {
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

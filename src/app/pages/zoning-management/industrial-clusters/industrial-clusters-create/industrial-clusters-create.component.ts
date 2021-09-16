import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { IndustrialClustersService } from '../../shared/services/industrial-clusters.service';
import { IndustrialClustersModel } from '../../shared/models/industrial-clusters.model';
import { formatDate } from '@angular/common';
import { IndustrialClusterDetailComponent } from '../industrial-cluster-detail/industrial-cluster-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { TreeNode } from 'primeng/api';
import { EconomicSectorModel } from '@app/pages/category/shared/models/economic-sector.model';
import { EconomicSectorService } from '@app/pages/category/shared/services/economic-sector.service';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import {HttpClient, HttpHeaders} from '@angular/common/http';

@Component({
    selector: 'industrial-clusters-create',
    templateUrl: './industrial-clusters-create.component.html',
    styleUrls: ['./industrial-clusters-create.component.scss']
})
export class IndustrialClustersCreateComponent implements OnInit {
    /********************************
    **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
    ********************************/
    @ViewChild(IndustrialClusterDetailComponent) _industrialClusterDetailComponent;
    @ViewChild(FileUploadComponent) uploadFileModal;

    @Input() indCltCode: string;
    @Input() passStageCode: string;
    @Input() modeView: string;
    @Input() isShowDetail: boolean;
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
                private stageService: StageService, public serviceEco: EconomicSectorService, 
                private http: HttpClient) {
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

    get numOfNewIndClt() {
        return this.actionFormGroup.get('numOfNewIndClt');
    }

    get accOfIndClt() {
        return this.actionFormGroup.get('accOfIndClt')
    }

    get accOfIndCltLandArea() {
        return this.actionFormGroup.get('accOfIndCltLandArea')
    }

    get fillRate() {
        return this.actionFormGroup.get('fillRate')
    }

    get economicSectors() {
        return this.actionFormGroup.get('economicSectors')
    }

    get maxArea() {
        return this.actionFormGroup.get('maxArea')
    }

    get maxAreaAftExp() {
        return this.actionFormGroup.get('maxAreaAftExp')
    }

    get numOfNewIndCltExp() {
        return this.actionFormGroup.get('numOfNewIndCltExp')
    }

    get numOfUpgIndClt() {
        return this.actionFormGroup.get('numOfUpgIndClt')
    }

    get siteCpstCost() {
        return this.actionFormGroup.get('siteCpstCost')
    }

    get infIvmCost() {
        return this.actionFormGroup.get('infIvmCost')
    }

    get infIvmCostOutSide() {
        return this.actionFormGroup.get('infIvmCostOutSide')
    }

    get upgIndCltCost() {
        return this.actionFormGroup.get('upgIndCltCost')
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
        try {
            this.service.getDetail(this.indCltCode).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.indClusterDetail = result.data;

                    let listEco = this.indClusterDetail['economicSectors']
                    let eco = ''
                    if (listEco.length > 0) {
                        for (let i = 0; i < listEco.length; i++) {
                            if (i == listEco.length - 1) {
                                eco = eco + listEco[i]['name']
                            }
                            else {
                                eco = eco + listEco[i]['name'] + ','
                            }
                        }
                    }

                    this.actionFormGroup.setValue({
                        'id': this.indClusterDetail.id,
                        'code': this.indClusterDetail.code,
                        'stageCode': this.indClusterDetail.stageCode,
                        'attachedFile': this.indClusterDetail.attachedFile == null ? '' : this.indClusterDetail.attachedFile,
                        'numOfNewIndClt': this.indClusterDetail.numOfNewIndClt,
                        'accOfIndClt': this.indClusterDetail.accOfIndClt,
                        'accOfIndCltLandArea': this.indClusterDetail.accOfIndCltLandArea,
                        'fillRate': this.indClusterDetail.fillRate,
                        // 'priIndustry': this.indClusterDetail.priIndustry,
                        'maxArea': this.indClusterDetail.maxArea,
                        'maxAreaAftExp': this.indClusterDetail.maxAreaAftExp,
                        'numOfNewIndCltExp': this.indClusterDetail.numOfNewIndCltExp,
                        'numOfUpgIndClt': this.indClusterDetail.numOfUpgIndClt,
                        'siteCpstCost': this.indClusterDetail.siteCpstCost,
                        'infIvmCost': this.indClusterDetail.infIvmCost,
                        'infIvmCostOutSide': this.indClusterDetail.infIvmCostOutSide,
                        'upgIndCltCost': this.indClusterDetail.upgIndCltCost,
                        'isActive': this.indClusterDetail.isActive == '1' ? true : false,
                        'createdAt': this.indClusterDetail.createdAt,
                        'updatedAt': this.indClusterDetail.updatedAt,
                        economicSectors: this.indClusterDetail['economicSectors'].length != 0 ? eco : null,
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

    initFormGroup() {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            stageCode: new FormControl('', [Validators.required]),
            attachedFile: new FormControl('', [Validator.FloatValidator]),
            numOfNewIndClt: new FormControl('', [Validator.IntegerValidator]),
            accOfIndClt: new FormControl('', [Validator.IntegerValidator]),
            accOfIndCltLandArea: new FormControl('', [Validator.FloatValidator]),
            fillRate: new FormControl('', [Validator.FloatValidator]),
            economicSectors: new FormControl(''),
            maxArea: new FormControl('', [Validator.FloatValidator]),
            maxAreaAftExp: new FormControl('', [Validator.FloatValidator]),
            numOfNewIndCltExp: new FormControl('', [Validator.IntegerValidator]),
            numOfUpgIndClt: new FormControl('', [Validator.IntegerValidator]),
            siteCpstCost: new FormControl('', [Validator.FloatValidator]),
            infIvmCost: new FormControl('', [Validator.FloatValidator]),
            infIvmCostOutSide: new FormControl('', [Validator.FloatValidator]),
            upgIndCltCost: new FormControl('', [Validator.FloatValidator]),
            isActive: new FormControl('1', [Validators.required]),
            createdAt: new FormControl(''),
            updatedAt: new FormControl('')
        });
    }

    back() {
        this.close()
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as IndustrialClustersModel;

        let ecoValue = []
        this.listEconomicCodes.forEach(element => {
            ecoValue.push({
                'code': element
            })
        });

        const reqObjectData = {
            'id': data.id ? data.id : null,
            'code': data.code,
            'stageCode': data.stageCode,
            'attachedFile': data.attachedFile ? data.attachedFile : null,
            'numOfNewIndClt': data.numOfNewIndClt ? data.numOfNewIndClt : null,
            'accOfIndClt': data.accOfIndClt ? data.accOfIndClt : null,
            'accOfIndCltLandArea': data.accOfIndCltLandArea ? data.accOfIndCltLandArea : null,
            'fillRate': data.fillRate ? data.fillRate : null,
            'priIndustry': data.priIndustry ? data.priIndustry : null,
            'maxArea': data.maxArea ? data.maxArea : null,
            'maxAreaAftExp': data.maxAreaAftExp ? data.maxAreaAftExp : null,
            'numOfNewIndCltExp': data.numOfNewIndCltExp ? data.numOfNewIndCltExp : null,
            'numOfUpgIndClt': data.numOfUpgIndClt ? data.numOfUpgIndClt : null,
            'siteCpstCost': data.siteCpstCost ? data.siteCpstCost : null,
            'infIvmCost': data.infIvmCost ? data.infIvmCost : null,
            'infIvmCostOutSide': data.infIvmCostOutSide ? data.infIvmCostOutSide : null,
            'upgIndCltCost': data.upgIndCltCost ? data.upgIndCltCost : null,
            "isActive": data.isActive ? "1" : "0",
            'createdAt': data.createdAt ? data.createdAt : null,
            'updatedAt': data.updatedAt ? data.updatedAt : null,
            economicSectors: this.listEconomicCodes.length > 0 ? ecoValue : null,
        }
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                this.service.create(reqObjectData).subscribe(rs => {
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
            try {
                this.service.update(reqObjectData).subscribe(rs => {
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
        this.disableAll(this.isShowDetail)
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
        this._industrialClusterDetailComponent.unHide();
    }
    //#endregion

    //#region industrial cluster detail
    openIndustrialClusterDetail(type: string) {
        if (!this.isShowIndCltDet) {
            if (type == 'CCN_MOI'){
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfNewIndClt.value
            }
            else if (type == 'CCN_CHINHTRANG') {
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfUpgIndClt.value
            }
            else if (type == 'CCN_MORONG') {
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfNewIndCltExp.value
            }
            else {}
            this.industrialClusterCode = this.indClusterDetail.code;
            this._industrialClusterDetailComponent.industrialClusterCode = this.industrialClusterCode;
            this._industrialClusterDetailComponent.typeIndClt = type;
            this._industrialClusterDetailComponent.open();
            this.isShowIndCltDet = !this.isShowIndCltDet;
        }
        else this._industrialClusterDetailComponent.close();
    }

    closeIndustrialClusterDetail() {
        this.disableAll(this.isShowDetail)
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

    disableAll(check: boolean) {
        let inputs = document.querySelectorAll("input");
        inputs.forEach(a => {
            a.disabled = check;
        })

        let selects = document.querySelectorAll("select");
        selects.forEach(s => {
            s.disabled = check;
        })
    }

    submitUploadFile($event){
        if ($event) {
          this.actionFormGroup.controls.attachedFile.setValue($event);
        }
        this.uploadFileModal.close();
      }

    openUploadFileModal() {
        this.uploadFileModal.open();
    }

    downloadFile() {
        if (this.actionFormGroup.controls.attachedFile.value == '' || this.actionFormGroup.controls.attachedFile.value == null){
            this.toast.error(this.translate.instant('file-download-invalid'))
        }
        else {
            // window.location.href = this.actionFormGroup.controls.attachedFile.value
            window.open(this.actionFormGroup.controls.attachedFile.value)
        }
    }
}

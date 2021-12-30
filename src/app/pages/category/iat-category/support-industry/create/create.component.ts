import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { EconomicSectorService } from '@app/pages/category/shared/services/economic-sector.service';
import { SupportIndustryService } from '@app/pages/category/shared/services/support-industry.service';
import { SupportIndustryModel } from '@app/pages/category/shared/models/support-industry.model';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss'],
    host: {
        '(document:click)': 'onClick($event)',
    }
})
export class CreateComponent implements OnInit {
    @ViewChild("dropdownEconomicSector") dropdownEconomicSector
    @ViewChild("dropdownSupportIndustry") dropdownSupportIndustry

    @ViewChild("inputTree") inputTree
    @ViewChild("inputTree1") inputTree1

    supportIndustryId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    supportIndustryDetail: SupportIndustryModel;

    // hide tree
    hideTreeEconomicSector: boolean;
    hideTreeSupportIndustry: boolean;
    // loading
    loadingEconomicSector: boolean;
    loadingSupportIndustry: boolean;
    // tree nodes
    treeNodeEconomicSectors: TreeNode[] = [];
    treeNodeSupportIndustrys: TreeNode[] = [];

    parentId: string = ''
    // selected node
    economicNodeSelected: any
    supportIndustrySelected: any    

    constructor(public authService: AuthService, public economicSvc: EconomicSectorService
        , public supportIndustrySvc: SupportIndustryService
        , public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService, private treeService: TreeService) {
        this.activatedRoute.params.subscribe(params => {
            this.supportIndustryId = params.id;
        })
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                this.activeUrl = val.url;
                if (this.activeUrl.includes("/create")) this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        })
        this.hideTreeEconomicSector = true;
        this.hideTreeSupportIndustry = true;
    }

    async ngOnInit(): Promise<void> {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            name: new FormControl('', [Validators.required]),
            parentText: new FormControl(''),
        });
        this.checkUrl();
        if (!this.isCreatePage && this.supportIndustryId) {
            this.loadData();
        }
        await this.loadEconomicSectorTreeTable();
        await this.loadSupportIndustryTreeTable()
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('name');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get parentText() {
        return this.actionFormGroup.get('parentText');
    }

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        try {
            this.supportIndustrySvc.read(this.supportIndustryId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.supportIndustryDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.supportIndustryDetail.id,
                        "code": this.supportIndustryDetail.code,
                        "name": this.supportIndustryDetail.name,
                        "parentText": this.supportIndustryDetail.parent == null ? "" : (this.supportIndustryDetail.parent.code + ": " + this.supportIndustryDetail.parent.name),
                    });
                    this.parentId = this.supportIndustryDetail.parent == null ? '' : this.supportIndustryDetail.parent.id
                    this.economicNodeSelected = this.supportIndustryDetail.economicSector
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    back() {
        this.routerService.navigate(['category/industry-and-trade/23'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form;

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                let reqObjectData = {
                    "code": Basic.trimAndRemoveDoubleSpace(data.code),
                    "name": Basic.trimAndRemoveDoubleSpace(data.name),
                    "parent": {
                        "id": this.parentId == '' ? null : this.parentId
                    },
                    "economicSector": {
                        "id": this.economicNodeSelected ? this.economicNodeSelected.id : null
                    }
                }
                this.supportIndustrySvc.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));
                        this.back();
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                }, error => {
                    if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                    else this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        } else {
            // Cập nhật
            try {
                let reqObjectData = {
                    "id": data.id,
                    "code": Basic.trimAndRemoveDoubleSpace(data.code),
                    "name": Basic.trimAndRemoveDoubleSpace(data.name),
                    "parent": {
                        "id": this.parentId == '' ? null : this.parentId
                    },
                    "economicSector": {
                        "id": this.economicNodeSelected ? this.economicNodeSelected.id : null
                    }
                }
                this.supportIndustrySvc.update(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));
                        this.back();
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                }, error => {
                    if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                    else this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        }
    }

    // json => tree
    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            leaf: jsonNode.childCount,
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
                level: jsonNode.level,
                parent: jsonNode.parent,
                parentId: jsonNode.parentId,
            },
            children: []
        }
        return newNode;
    }

    async loadEconomicSectorTreeTable() {
        this.loadingEconomicSector = true;
        let listEconomicSector = []
        try {
            await this.economicSvc.get_list('code', 'asc', '').toPromise().then(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    listEconomicSector = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < listEconomicSector.length; i++) {
                        const economic = listEconomicSector[i];
                        let treeNode = this.json2TreeNode(economic);
                        let treeNodeItem = new TreeNodeItem(economic.id, economic.parentId, treeNode);
                        this.treeService.nodeArray.push(treeNodeItem);
                    }
                    this.treeService.buildTree();
                    this.treeNodeEconomicSectors = this.treeService.treeNodes
                    this.treeService.nodeArray = []
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loadingEconomicSector = false;
    }

    onNodeSelectEconomicSector(event) {
        if (event.node.data.level == '4') {
            this.actionFormGroup.patchValue({
                "name": event.node.data.name
            });
            this.economicNodeSelected = event.node.data
            this.hideTreeEconomicSector = true;
        }
    }

    deleteNodeSelectEconomicSector() {
        this.actionFormGroup.patchValue({
            "name": ""
        });
        this.parentId = ''
        this.hideTreeEconomicSector = true;
        this.economicNodeSelected = null;
    }

    async loadSupportIndustryTreeTable() {
        this.loadingSupportIndustry = true;
        let listSupportIndustry = []
        try {
            await this.supportIndustrySvc.getList('code', 'asc', '').toPromise().then(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    listSupportIndustry = result.data;
                    listSupportIndustry = listSupportIndustry.filter(s => s.id != this.supportIndustryId)
                    if (this.supportIndustryId) {
                        this.supportIndustrySvc.getChildren(this.supportIndustryId, 'code', 'asc', '').subscribe(rs => {
                            let result = rs as ApiReturnModel;
                            if (result.code == 0) {
                                let listChildren = result.data
                                listChildren.forEach(child => {
                                    listSupportIndustry = listSupportIndustry.filter(s => s.id != child.id)
                                })
                                this.treeService.nodeArray = []
                                this.treeService.treeNodes = []
                                for (let i = 0; i < listSupportIndustry.length; i++) {
                                    const supportIndustry = listSupportIndustry[i];
                                    let treeNode = this.json2TreeNode(supportIndustry);
                                    let treeNodeItem
                                    if (!supportIndustry.parent) {
                                        treeNodeItem = new TreeNodeItem(supportIndustry.id, null, treeNode);
                                    }
                                    else {
                                        treeNodeItem = new TreeNodeItem(supportIndustry.id, supportIndustry.parent.id, treeNode);
                                    }
                                    this.treeService.nodeArray.push(treeNodeItem);
                                }
                                this.treeService.buildTree();
                                this.treeNodeSupportIndustrys = this.treeService.treeNodes
                                this.treeService.nodeArray = []
                            } else {
                                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                            }
                        }, error => {
                            if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                            else this.toast.error(error.statusText);
                        })
                    }
                    else {
                        this.treeService.nodeArray = []
                        this.treeService.treeNodes = []
                        for (let i = 0; i < listSupportIndustry.length; i++) {
                            const supportIndustry = listSupportIndustry[i];
                            let treeNode = this.json2TreeNode(supportIndustry);
                            let treeNodeItem
                            if (!supportIndustry.parent) {
                                treeNodeItem = new TreeNodeItem(supportIndustry.id, null, treeNode);
                            }
                            else {
                                treeNodeItem = new TreeNodeItem(supportIndustry.id, supportIndustry.parent.id, treeNode);
                            }
                            this.treeService.nodeArray.push(treeNodeItem);
                        }
                        this.treeService.buildTree();
                        this.treeNodeSupportIndustrys = this.treeService.treeNodes
                        this.treeService.nodeArray = []
                    }
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loadingSupportIndustry = false;
    }

    onNodeSelectSupportIndustry(event) {
        this.actionFormGroup.patchValue({
            "parentText": event.node.data.name
        });
        this.parentId = event.node.data.id;
        this.supportIndustrySelected = event.node.data
        this.hideTreeSupportIndustry = true;
    }

    deleteNodeSelectSupportIndustry() {
        this.actionFormGroup.patchValue({
            "parentText": ""
        });
        this.parentId = ''
        this.hideTreeSupportIndustry = true;
        this.supportIndustrySelected = null;
    }

    onClick(event) {
        if (!this.dropdownEconomicSector.nativeElement.contains(event.target)
            && this.inputTree.nativeElement != event.target
            && event.target.className != "pi pi-fw pi-chevron-down"
            && event.target.className != "pi pi-fw pi-chevron-right") {
            this.hideTreeEconomicSector = true;
        }
        if (!this.dropdownSupportIndustry.nativeElement.contains(event.target)
            && this.inputTree1.nativeElement != event.target
            && event.target.className != "pi pi-fw pi-chevron-down"
            && event.target.className != "pi pi-fw pi-chevron-right") {
            this.hideTreeSupportIndustry = true;
        }
    }
}

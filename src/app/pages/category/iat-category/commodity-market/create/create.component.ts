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
import { CommodityMarketModel } from '@app/pages/category/shared/models/commodity-market.model';
import { CommodityMarketService } from '@app/pages/category/shared/services/commodity-market.service';
import { ObjTypeModel } from '@app/shared/models/main.model';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss'],
    host: {
        '(document:click)': 'onClick($event)',
    }
})
export class CreateComponent implements OnInit {
    @ViewChild("dropdown") dropdown

    @ViewChild("inputTree") inputTree

    commodityMarketId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    commodityMarketDetail: CommodityMarketModel;

    // hide tree
    hideTree: boolean;
    // loading
    loading: boolean;
    // tree nodes
    treeNodes: TreeNode[] = [];

    parentId: string = ''
    // selected node
    selectedNode: any

    disabledSelected: boolean = true
    listTypes: ObjTypeModel[] = []
    objClass = "CommodityMarket"
    constructor(public authService: AuthService
        , public commodityMarketSvc: CommodityMarketService
        , public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService, private treeService: TreeService) {
        this.activatedRoute.params.subscribe(params => {
            this.commodityMarketId = params.id;
        })
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                this.activeUrl = val.url;
                if (this.activeUrl.includes("/create")) this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        })
        this.hideTree = true;
    }

    ngOnInit(): void {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            name: new FormControl('', [Validators.required]),
            type: new FormControl('', [Validators.required]),
            parentText: new FormControl(''),
        });
        this.checkUrl();
        if (!this.isCreatePage && this.commodityMarketId) {
            this.loadData();
        }
        this.loadCommodityMarketTreeTable()
        this.getType()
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

    get type() {
        return this.actionFormGroup.get('type');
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
            this.commodityMarketSvc.read(this.commodityMarketId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.commodityMarketDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.commodityMarketDetail.id,
                        "code": this.commodityMarketDetail.code,
                        "name": this.commodityMarketDetail.name,
                        "type": this.commodityMarketDetail.type ? this.commodityMarketDetail.type.code : '',
                        "parentText": this.commodityMarketDetail.parent == null ? "" : (this.commodityMarketDetail.parent.name),
                    });
                    this.parentId = this.commodityMarketDetail.parent == null ? '' : this.commodityMarketDetail.parent.id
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
        this.routerService.navigate(['category/industry-and-trade/24'], { queryParams: {} });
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
                    "type": {
                        "code": data.type ? data.type : null
                    }
                }
                this.commodityMarketSvc.create(reqObjectData).subscribe(rs => {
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
                    "type": {
                        "code": data.type ? data.type : null
                    }
                }
                this.commodityMarketSvc.update(reqObjectData).subscribe(rs => {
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
                type: jsonNode.type,
                parent: jsonNode.parent,
                parentId: jsonNode.parentId,
            },
            children: []
        }
        return newNode;
    }

    loadCommodityMarketTreeTable() {
        this.loading = true;
        let listCommodityMarket = []
        try {
            this.commodityMarketSvc.getList('code', 'asc', '').subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    listCommodityMarket = result.data;
                    listCommodityMarket = listCommodityMarket.filter(s => s.id != this.commodityMarketId)
                    if (this.commodityMarketId) {
                        this.commodityMarketSvc.getChildren(this.commodityMarketId, 'code', 'asc', '').subscribe(rs => {
                            let result = rs as ApiReturnModel;
                            if (result.code == 0) {
                                let listChildren = result.data
                                listChildren.forEach(child => {
                                    listCommodityMarket = listCommodityMarket.filter(s => s.id != child.id)
                                })
                                this.treeService.nodeArray = []
                                this.treeService.treeNodes = []
                                for (let i = 0; i < listCommodityMarket.length; i++) {
                                    const commodityMarket = listCommodityMarket[i];
                                    let treeNode = this.json2TreeNode(commodityMarket);
                                    let treeNodeItem
                                    if (!commodityMarket.parent) {
                                        treeNodeItem = new TreeNodeItem(commodityMarket.id, null, treeNode);
                                    }
                                    else {
                                        treeNodeItem = new TreeNodeItem(commodityMarket.id, commodityMarket.parent.id, treeNode);
                                    }
                                    this.treeService.nodeArray.push(treeNodeItem);
                                }
                                this.treeService.buildTree();
                                this.treeNodes = this.treeService.treeNodes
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
                        for (let i = 0; i < listCommodityMarket.length; i++) {
                            const commodityMarket = listCommodityMarket[i];
                            let treeNode = this.json2TreeNode(commodityMarket);
                            let treeNodeItem
                            if (!commodityMarket.parent) {
                                treeNodeItem = new TreeNodeItem(commodityMarket.id, null, treeNode);
                            }
                            else {
                                treeNodeItem = new TreeNodeItem(commodityMarket.id, commodityMarket.parent.id, treeNode);
                            }
                            this.treeService.nodeArray.push(treeNodeItem);
                        }
                        this.treeService.buildTree();
                        this.treeNodes = this.treeService.treeNodes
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
        this.loading = false;
    }

    onNodeSelect(event) {
        this.actionFormGroup.patchValue({
            "parentText": event.node.data.name
        });
        this.parentId = event.node.data.id;
        this.selectedNode = event.node.data
        this.hideTree = true;
    }

    deleteNodeSelect() {
        this.actionFormGroup.patchValue({
            "parentText": ""
        });
        this.parentId = ''
        this.hideTree = true;
        this.selectedNode = null;
    }

    getType() {
        try {
            this.commodityMarketSvc.objType_list_by_objClass(this.objClass).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data;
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

    onClick(event) {
        if (!this.dropdown.nativeElement.contains(event.target)
            && this.inputTree.nativeElement != event.target
            && event.target.className != "pi pi-fw pi-chevron-down"
            && event.target.className != "pi pi-fw pi-chevron-right") {
            this.hideTree = true;
        }
    }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PriceStabilizedGoodService } from '../../../shared/services/price-stabilized-good.service';
import { PriceStabilizedGoodModel } from '../../../shared/models/price-stabilized-good.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UnitModel } from '@app/pages/category/shared/models/unit.model';
import { UnitService } from '@app/pages/category/shared/services/unit.service';
import { Basic } from '@app/core/lib/basic';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';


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

    priceStabilizedGoodId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    priceStabilizedGoodDetail: PriceStabilizedGoodModel;
    // Unit
    selectionUnit: any
    listUnits: UnitModel[] = []
    // tree
    loading: boolean;
    treeNodes: TreeNode[] = [];
    hideTree:  boolean
    parentSelected: any
    parentId: string
    constructor(public authService: AuthService, public service: PriceStabilizedGoodService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService
        , public unitSvc: UnitService
        , public treeService: TreeService) {
        this.activatedRoute.params.subscribe(params => {
            this.priceStabilizedGoodId = params.id;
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
            unit: new FormControl(''),
            parentText: new FormControl(''),
        });
        this.getUnits('name', 'asc', '')
        this.getListPriceStabilizedGoods()
        this.checkUrl()
        if (!this.isCreatePage && this.priceStabilizedGoodId) {
            this.loadData();
        }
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

    get unit() {
        return this.actionFormGroup.get('unit')
    }

    get parentText() {
        return this.actionFormGroup.get('parentText')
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
            this.service.getDetail(this.priceStabilizedGoodId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.priceStabilizedGoodDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.priceStabilizedGoodDetail.id,
                        "code": this.priceStabilizedGoodDetail.code,
                        "name": this.priceStabilizedGoodDetail.name,
                        "unit": this.priceStabilizedGoodDetail.unit ? this.priceStabilizedGoodDetail.unit.id : '',
                        "parentText": this.priceStabilizedGoodDetail.parent == null ? "" : (this.priceStabilizedGoodDetail.parent.code + ": " + this.priceStabilizedGoodDetail.parent.name),
                    });
                    this.selectionUnit = this.priceStabilizedGoodDetail.unit.id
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

    getUnits(sortBy: string, sortOrder: string, searchKey: string) {
        try {
            this.unitSvc.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listUnits = result.data;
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
        this.routerService.navigate(['category/industry-and-trade/8'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as PriceStabilizedGoodModel;
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                let reqObjectData = {
                    "code": Basic.trimAndRemoveDoubleSpace(data.code),
                    "name": Basic.trimAndRemoveDoubleSpace(data.name),
                    "unit": {
                        id: data.unit ? data.unit : null
                    },
                    "parent": {
                        id: this.parentId == '' ? null : this.parentId
                    }
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));
                        this.back()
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
                    "unit": {
                        id: data.unit ? data.unit : null
                    },
                    "parent": {
                        id: this.parentId == '' ? null : this.parentId
                    }
                }
                this.service.update(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));
                        this.back()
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

    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
                parent: jsonNode.parent,
                unit: jsonNode.unit,
                lgspId: jsonNode.lgspId,
                syncStatus: jsonNode.syncStatus,
                syncDate: jsonNode.syncDate,
            },
            children: []
        }
        return newNode;
    }

    getListPriceStabilizedGoods() {
        this.loading = true;
        let listPriceStabilizedGoods = []
        try {
            this.service.getList('code', 'asc', '').subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    listPriceStabilizedGoods = result.data;
                    listPriceStabilizedGoods = listPriceStabilizedGoods.filter(s => s.id != this.priceStabilizedGoodId)
                    if (this.priceStabilizedGoodId) {
                        this.service.getChildren(this.priceStabilizedGoodId, 'code', 'asc', '').subscribe(rs => {
                            let result = rs as ApiReturnModel;
                            if (result.code == 0) {
                                let listChildren = result.data
                                listChildren.forEach(child => {
                                    listPriceStabilizedGoods = listPriceStabilizedGoods.filter(s => s.id != child.id)
                                })
                                this.treeService.nodeArray = []
                                this.treeService.treeNodes = []
                                for (let i = 0; i < listPriceStabilizedGoods.length; i++) {
                                    const item = listPriceStabilizedGoods[i];
                                    let treeNode = this.json2TreeNode(item);
                                    let treeNodeItem
                                    if (!item.parent) {
                                        treeNodeItem = new TreeNodeItem(item.id, null, treeNode);
                                    }
                                    else {
                                        treeNodeItem = new TreeNodeItem(item.id, item.parent.id, treeNode);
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
                        for (let i = 0; i < listPriceStabilizedGoods.length; i++) {
                            const supportIndustry = listPriceStabilizedGoods[i];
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
            "parentText": event.node.data.code + ': ' + event.node.data.name
        });
        this.parentId = event.node.data.id;
        this.parentSelected = event.node.data
        this.hideTree = true;
    }

    deleteNodeSelect() {
        this.actionFormGroup.patchValue({
            "parentText": this.translate.instant('category-price-stabilized-good-parent-select')
        });
        this.parentId = ''
        this.hideTree = true;
        this.parentSelected = null;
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

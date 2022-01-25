import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { PriceStabilizedGoodModel } from '@app/pages/category/shared/models/price-stabilized-good.model';
import { PriceStabilizedGoodService } from '@app/pages/category/shared/services/price-stabilized-good.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';

@Component({
    selector: 'app-hide',
    templateUrl: './hide.component.html',
    styleUrls: ['./hide.component.scss']
})
export class HideComponent implements OnInit {

    listPriceStabilized: PriceStabilizedGoodModel[] = [];

    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = '';
    sortOrder: string = '';

    selectedNodes: any = []

    objClass: string = 'PriceStabilizedGoods'
    listHide = []
    loading: boolean;
    treeNodes: TreeNode[] = [];
    constructor(public authService: AuthService, private priceStabilizedService: PriceStabilizedGoodService,
        public toast: ToastrService, private routerService: Router, public translate: TranslateService,
        private hideCateSvc: HideCategoryService, private treeService: TreeService) { }

    ngOnInit(): void {
        this.treeNodes = []
        this.loadTreeTable();
        this.listHide = []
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

    loadTreeTable() {
        this.loading = true;
        this.listPriceStabilized = []
        try {
            this.priceStabilizedService.getList('code', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listPriceStabilized = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listPriceStabilized.length; i++) {
                        const item = this.listPriceStabilized[i];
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
                    this.treeNodes = this.treeService.treeNodes;

                    this.loadCheckbox()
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
        this.loading = false;
    }

    loadCheckbox() {
        this.priceStabilizedService.getListHide(this.hideCateSvc.userId, 'code', 'asc', '').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let listTree = result.data

                this.selectedNodes = []

                for (let i = 0; i < listTree.length; i++) {
                    const item = listTree[i];
                    let treeNode = this.json2TreeNode(item);
                    let treeNodeItem
                    if (!item.parent) {
                        treeNodeItem = new TreeNodeItem(item.id, null, treeNode);
                    }
                    else {
                        treeNodeItem = new TreeNodeItem(item.id, item.parent.id, treeNode);
                    }
                    this.selectedNodes.push(treeNodeItem.treeNode)
                }
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    back() {
        this.routerService.navigate(['category/industry-and-trade/8'], { queryParams: {} });
    }

    hide() {
        this.listHide = []
        // chọn checkbox
        if (this.selectedNodes.length > 0) {
            this.selectedNodes.forEach(node => {
                let reqObjectData = {
                    userId: this.hideCateSvc.userId,
                    objectId: node.data.id,
                    objClass: this.objClass
                }
                this.listHide.push(reqObjectData)
            })
        }
        else { }

        // 1. Xóa
        this.hideCateSvc.delete(this.hideCateSvc.userId, this.objClass).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                // tạo mới
                this.hideCateSvc.create(this.listHide).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("hide-success"));
                    }
                    else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                    this.back()
                })
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    chooseNode(node) {
        if (node.parent == null) { }
        else {
            this.selectedNodes = this.selectedNodes.filter(s => s.data.id != node.parent.data.id)
        }
    }
}

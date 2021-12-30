import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ProductSectorModel } from '../../../shared/models/product-sector.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { CommodityMarketModel } from '@app/pages/category/shared/models/commodity-market.model';
import { CommodityMarketService } from '@app/pages/category/shared/services/commodity-market.service';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

    loading: boolean;
    treeNodes: TreeNode[] = [];

    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    searchKey: string = "";
    sortBy: string = 'name';
    sortOrder: string = 'asc';

    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    listCommodityMarkets: CommodityMarketModel[] = []
    objClass: string = 'CommodityMarket'
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;

    selectedNodes: any = []
    constructor(public authService: AuthService, public commodityMarketSvc: CommodityMarketService, public toast: ToastrService,
        private routerService: Router, public translate: TranslateService,
        private treeService: TreeService,
        private userPermService: UserPermissionService) { }

    ngOnInit(): void {
        this.loadTreeTable(this.sortBy, this.sortOrder, this.searchKey);
        this.getCurrentObjClass();
    }

    checkPermission(objClass: ObjClassModel, type: PermissionType) {
        if (!objClass.id) return false;
        return this.userPermService.checkPermission(objClass, type)
    }

    getCurrentObjClass() {
        try {
            this.userPermService.getObjClassByCode(this.objClass, "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let data = result.data as ObjClassModel[];
                    for (let oc of data) {
                        if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
                            this.currentObjClass = oc;
                            break;
                        }
                    }
                    if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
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
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable(sortBy: string, sortOrder: string, searchKey: string) {
        this.loading = true;
        this.listCommodityMarkets = []
        try {
            this.commodityMarketSvc.getList(sortBy, sortOrder, searchKey).subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listCommodityMarkets = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listCommodityMarkets.length; i++) {
                        const commodityMarket = this.listCommodityMarkets[i];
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
                    this.trees = this.treeService.treeNodes
                    this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
                    this.treeService.nodeArray = []
                    //this.getCurrentObjClass();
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

    onPageChange() {
        this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
    }

    search($event) {
        this.searchKey = $event['search_string'];
        this.loadTreeTable(this.sortBy, this.sortOrder, this.searchKey);
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/24/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/24/update', id], { queryParams: {} });
    }

    delete(node: any) {
        let children = [];
        this.treeService.findChildrenNode(node.node, node.node, children);
        if (children.length > 0) {
            return this.toast.error(this.translate.instant('category-commodity-market-delete-invalid'))
        }
        else {
            this.title = "category-commodity-market-confirmdelete_title";
            this.subTitle = "category-commodity-market-confirmdelete_subtitle";
            this.modalType = "delete";
            this.deleteModal.open(node.node.data.id);
        }
    }

    submit($event) {
        try {
            this.commodityMarketSvc.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));
                    this.loadTreeTable(this.sortBy, this.sortOrder, this.searchKey);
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

        this.deleteModal.close();
    }
}

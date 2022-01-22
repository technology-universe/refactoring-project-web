import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PriceStabilizedGoodService } from '../../../shared/services/price-stabilized-good.service';
import { PriceStabilizedGoodModel } from '../../../shared/models/price-stabilized-good.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
    listPriceStabilizedGoods: PriceStabilizedGoodModel[] = [];

    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;
    objClass: string = 'PriceStabilizedGoods'
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;

    // tree
    loading: boolean;
    treeNodes: TreeNode[] = [];
    trees: TreeNode[] = []
    selectedNodes: any = []

    constructor(public authService: AuthService, private router: Router, private priceStabilizedGoodSvc: PriceStabilizedGoodService,
        public toast: ToastrService, private routerService: Router,
        public translate: TranslateService, private hideCateSvc: HideCategoryService,
        private userPermService: UserPermissionService, private treeService: TreeService) { }

    ngOnInit(): void {
        this.loadTreeTable()
        //this.searchData(this.sortBy, this.sortOrder, this.searchKey)
        // this.getCurrentObjClass();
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
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.statusText);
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

    loadTreeTable() {
        this.loading = true;
        this.listPriceStabilizedGoods = []
        try {
            this.priceStabilizedGoodSvc.getListShow(this.priceStabilizedGoodSvc.userId, 'code', 'asc', this.searchKey).subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listPriceStabilizedGoods = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listPriceStabilizedGoods.length; i++) {
                        const item = this.listPriceStabilizedGoods[i];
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
                    this.trees = this.treeService.treeNodes
                    this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
                    this.treeService.nodeArray = []
                    this.getCurrentObjClass();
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
    // searchData(sortBy: string, sortOrder: string, searchKey: string) {
    //   try {
    //     this.PriceStabilizedGoodService.getListShow(this.PriceStabilizedGoodService.userId, sortBy, sortOrder, searchKey).subscribe(rs => {
    //       let result = rs as ApiReturnModel;
    //       if (result.code == 0) {
    //         this.allPriceStabilizedGoods = result.data;
    //         this.getCurrentObjClass();
    //       } else {
    //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //       }
    //     }, error => {
    //       this.toast.error(error.message);
    //     })
    //   } catch (error) {
    //     this.toast.error(error.statusText);
    //   }
    // }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        this.loadTreeTable()
        //this.searchData(this.sortBy, this.sortOrder, this.searchKey)
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/8/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/8/update', id], { queryParams: {} });
    }

    delete(node: any) {
        let children = [];
        this.treeService.findChildrenNode(node.node, node.node, children);
        if (children.length > 0) {
            return this.toast.error(this.translate.instant('category-price-stabilized-good-delete-invalid'))
        }
        else {
            this.title = "category-price-stabilized-good-confirmdelete_title";
            this.subTitle = "category-price-stabilized-good-confirmdelete_subtitle";
            this.modalType = "delete";
            this.deleteModal.open(node.node.data.id);
        }
    }

    submit($event) {
        try {
            this.priceStabilizedGoodSvc.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));
                    this.loadTreeTable()
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.deleteModal.close();
    }

    hide() {
        this.routerService.navigate(['category/industry-and-trade/8/hide'], { queryParams: {} });
    }

    toggleHide(node: any) {
        this.selectedNodes = []
        this.selectedNodes.push(node.node);
        this.treeService.findChildrenNode(node.node, node.node, this.selectedNodes)
        let listHide = []
        this.selectedNodes.forEach(node => {
            let reqObjectData = {
                userId: this.hideCateSvc.userId,
                objectId: node.data.id,
                objClass: this.objClass
            }
            listHide.push(reqObjectData)
        })
        this.hideCateSvc.create(listHide).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translate.instant("hide-success"));
                this.loadTreeTable()
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { EconomicSectorService } from '../../../shared/services/economic-sector.service';
import { EconomicSectorModel } from '../../../shared/models/economic-sector.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';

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
    sortBy: string = '';
    sortOrder: string = '';

    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    ecoms: EconomicSectorModel[] = []
    objClass: string = 'EconomicSector'
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;

    selectedNodes: any = []

    constructor(public authService: AuthService, public economicSectorService: EconomicSectorService, public toast: ToastrService,
        private routerService: Router, public translate: TranslateService,
        private treeService: TreeService, private hideCateSvc: HideCategoryService,
        private userPermService: UserPermissionService) { }

    ngOnInit(): void {
        this.treeNodes = []
        this.loadTreeTable();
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
                parentCode: jsonNode.parentCode,
                show: jsonNode.show,
                syncDate: jsonNode.syncDate,
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable() {
        this.loading = true;
        this.ecoms = []
        try {
            this.economicSectorService.getListShow(this.economicSectorService.userId, 'code', 'asc', this.searchKey).subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.ecoms = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.ecoms.length; i++) {
                        const ecomValue = this.ecoms[i];
                        let treeNode = this.json2TreeNode(ecomValue);
                        let treeNodeItem = new TreeNodeItem(ecomValue.id, ecomValue.parentId, treeNode);
                        this.treeService.nodeArray.push(treeNodeItem);
                    }

                    this.treeService.buildTree();
                    // this.treeNodes = this.treeService.treeNodes;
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

    search($event) {
        this.searchKey = $event['search_string'];

        this.loadTreeTable();
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/1/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/1/update', id], { queryParams: {} });
    }

    delete(node: any) {
        let children = [];
        this.treeService.findChildrenNode(node.node, node.node, children);
        if (children.length > 0) {
            return this.toast.error(this.translate.instant('category-economic-sector-delete-invalid'))
        }
        else {
            this.title = "category-economic-sector-confirmdelete_title";
            this.subTitle = "category-economic-sector-confirmdelete_subtitle";
            this.modalType = "delete";
            this.deleteModal.open(node.node.data.id);
        }
    }

    submit($event) {
        try {
            this.economicSectorService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));

                    this.loadTreeTable();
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

    // route to hide component
    hide() {
        this.routerService.navigate(['category/industry-and-trade/1/hide'], { queryParams: {} });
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

        // tạo mới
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

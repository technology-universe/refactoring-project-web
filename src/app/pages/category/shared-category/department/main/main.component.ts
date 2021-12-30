import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';

import { DepartmentModel } from '../../../shared/models/department.model';
import { DepartmentService } from '../../../shared/services/department.service';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjClassModel } from '@core/services/permission/models/permission.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

    loading: boolean;
    treeNodes: TreeNode[] = [];
    listDepartment: DepartmentModel[] = [];
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    selectedNodes: any = []
    trees: TreeNode[] = [];

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';
    page: number = 1;
    pageSize: number = 10;

    objClass: string = 'Department';
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;

    constructor(public authService: AuthService, public service: DepartmentService, public toast: ToastrService, private routerService: Router,
        public translate: TranslateService, private treeService: TreeService, private hideCateSvc: HideCategoryService,
        private userPermService: UserPermissionService) { }

    ngOnInit(): void {
        this.loadTreeTable();
        // this.getCurrentObjClass();
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }
    // checkPermission(objClass: ObjClassModel, type: PermissionType) {
    //     if (!objClass.id) return false;
    //     return this.userPermService.checkPermission(objClass, type)
    // }

    // getCurrentObjClass() {
    //     try {
    //         this.userPermService.getObjClassByCode(this.objClass, "").subscribe(rs => {
    //             let result = rs as ApiReturnModel;
    //             if (result.code == 0) {
    //                 let data = result.data as ObjClassModel[];
    //                 for (let oc of data) {
    //                     if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
    //                         this.currentObjClass = oc;
    //                         break;
    //                     }
    //                 }
    //                 if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
    //             } else {
    //                 if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //             }
    //         }, error => {
    //             this.toast.error(error.statusText);
    //         })
    //     } catch (error) {
    //         this.toast.error(error.statusText);
    //     }
    // }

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
        this.listDepartment = []
        try {
            this.service.getListShow(this.service.userId, this.sortBy, this.sortOrder, this.searchKey).subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDepartment = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listDepartment.length; i++) {
                        const departmentValue = this.listDepartment[i];
                        let treeNode = this.json2TreeNode(departmentValue);
                        let treeNodeItem = new TreeNodeItem(departmentValue.id, departmentValue.parentId, treeNode);
                        this.treeService.nodeArray.push(treeNodeItem);
                    }

                    this.treeService.buildTree();
                    // this.treeNodes = this.treeService.treeNodes;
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

        this.loadTreeTable();
    }

    create() {
        this.routerService.navigate(['category/shared/7/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/shared/7/update', id], { queryParams: {} });
    }

    delete(node: any) {
        let children = [];
        this.treeService.findChildrenNode(node.node, node.node, children);
        if (children.length > 0) {
            return this.toast.error(this.translate.instant('category-error-delete'))
        }
        else {
            this.title = "category-department-confirmdelete_title";
            this.subTitle = "category-department-confirmdelete_subtitle";
            this.modalType = "delete";
            this.deleteModal.open(node.node.data.id);
        }
    }

    submit($event) {
        try {
            this.service.delete($event).subscribe(rs => {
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
        this.routerService.navigate(['category/shared/7/hide'], { queryParams: {} });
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

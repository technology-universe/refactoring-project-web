import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { HideCategoryModel } from '@app/pages/category/shared/models/hide-show-model';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { DepartmentService } from '@app/pages/category/shared/services/department.service';
import { DepartmentModel } from '@app/pages/category/shared/models/department.model';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
    selector: 'app-hide',
    templateUrl: './hide.component.html',
    styleUrls: ['./hide.component.scss']
})
export class HideComponent implements OnInit {

    loading: boolean;
    treeNodes: TreeNode[] = [];
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;
    // List Economics
    departments: DepartmentModel[] = []
    // node selected
    selectedNodes: any = []
    //
    objClass: string = 'Department'
    listHide = []

    constructor(public authService: AuthService, public departmentService: DepartmentService, public toast: ToastrService,
        private routerService: Router, public translate: TranslateService,
        private treeService: TreeService,
        private hideCateSvc: HideCategoryService) { }

    ngOnInit(): void {
        this.treeNodes = []
        this.loadTreeTable();
        this.listHide = []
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
                show: jsonNode.show
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable() {
        this.loading = true;
        this.departments = []
        try {
            this.departmentService.getList('code', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.departments = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.departments.length; i++) {
                        const departmentValue = this.departments[i];
                        let treeNode = this.json2TreeNode(departmentValue);
                        let treeNodeItem = new TreeNodeItem(departmentValue.id, departmentValue.parentId, treeNode);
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
        this.departmentService.getListHide(this.hideCateSvc.userId, 'code', 'asc', '').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let listTree = result.data

                this.selectedNodes = []

                for (let i = 0; i < listTree.length; i++) {
                    const departmentValue = listTree[i];
                    let treeNode = this.json2TreeNode(departmentValue);
                    let treeNodeItem = new TreeNodeItem(departmentValue.id, departmentValue.parentId, treeNode);
                    this.selectedNodes.push(treeNodeItem.treeNode)
                }
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    back() {
        this.routerService.navigate(['category/shared/7'], { queryParams: {} });
    }

    // Button "Ẩn"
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
                    this.routerService.navigate(['category/shared/7'], { queryParams: {} });
                })
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { AttachedFileTypeService } from '../../shared/services/attached-file-type.service';
import { AttachedFileTypeModel } from '../../shared/models/attached-file-type.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';

@Component({
    selector: 'app-attached-file-type',
    templateUrl: './attached-file-type.component.html',
    styleUrls: ['./attached-file-type.component.scss']
})
export class AttachedFileTypeComponent implements OnInit {

    loading: boolean;
    treeNodes: TreeNode[] = [];
    @ViewChild('tt') treeTable

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    listFiles: AttachedFileTypeModel[] = []
    constructor(public authService: AuthService, public attachedFileTypeService: AttachedFileTypeService, public toast: ToastrService,
        private routerService: Router, public translate: TranslateService,
        private treeService: TreeService, private userPermService: UserPermissionService) { }

    ngOnInit(): void {
        this.loadTreeTable()
    }

    isAdmin() {
        return this.userPermService.isAdmin()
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
        this.listFiles = []
        try {
            this.attachedFileTypeService.getList(this.sortBy, this.sortOrder, this.searchKey).subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listFiles = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listFiles.length; i++) {
                        const ecomValue = this.listFiles[i];
                        let treeNode = this.json2TreeNode(ecomValue);
                        let treeNodeItem = new TreeNodeItem(ecomValue.id, ecomValue.parentId, treeNode);
                        this.treeService.nodeArray.push(treeNodeItem);
                    }

                    this.treeService.buildTree();
                    // this.treeNodes = this.treeService.treeNodes;
                    this.trees = this.treeService.treeNodes

                    this.treeNodes = this.trees.slice(this.page - 1, this.page * this.pageSize)
                    this.treeService.nodeArray = []

                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })

        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loading = false;
    }

    search($event) {
        this.searchKey = $event['search_string'];
        
        this.loadTreeTable();
    }

    onPageChange() {
        this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
    }
}

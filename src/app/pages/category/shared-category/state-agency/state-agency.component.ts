import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { StateAgencyService } from '../../shared/services/state-agency.service';
import { StateAgencyModel } from '../../shared/models/state-agency';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-state-agency',
    templateUrl: './state-agency.component.html',
    styleUrls: ['./state-agency.component.scss']
})
export class StateAgencyComponent implements OnInit {

    loading: boolean;
    treeNodes: TreeNode[] = [];
    listStateAgency: StateAgencyModel[] = []

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    constructor(public authService: AuthService, private router: Router, private stateAgencyService: StateAgencyService,
        public toast: ToastrService, private treeService: TreeService,
        private userPermService: UserPermissionService, public translate: TranslateService) { }

    ngOnInit(): void {
        this.loadTreeTable();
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
                parentId: jsonNode.parentId,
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
        this.listStateAgency = []
        try {
            this.stateAgencyService.getAllStateAgencies(this.sortBy, this.sortOrder, this.searchKey).subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listStateAgency = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listStateAgency.length; i++) {
                        const stateAgency = this.listStateAgency[i];
                        let treeNode = this.json2TreeNode(stateAgency);
                        let treeNodeItem = new TreeNodeItem(stateAgency.id, stateAgency.parentId, treeNode);
                        this.treeService.nodeArray.push(treeNodeItem);
                    }

                    this.treeService.buildTree();
                    // this.treeNodes = this.treeService.treeNodes;
                    this.trees = this.treeService.treeNodes

                    this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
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

    onPageChange() {
        this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
    }

    search($event) {
        this.searchKey = $event['search_string'];
        
        this.loadTreeTable();
    }

}

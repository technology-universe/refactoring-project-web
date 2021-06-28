import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { StateAgencyService } from '../../shared/services/state-agency.service';
import { StateAgencyModel } from '../../shared/models/state-agency';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

@Component({
    selector: 'app-state-agency',
    templateUrl: './state-agency.component.html',
    styleUrls: ['./state-agency.component.scss']
})
export class StateAgencyComponent implements OnInit {

    loading: boolean;
    treeNodes: TreeNode[] = [];

    searchKey: string = "";
    sortBy: string = '';
    sortOrder: string = '';

    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    constructor(private router: Router, private stateAgencyService: StateAgencyService, public toast: ToastrService) { }

    ngOnInit(): void {
        this.loadNodes();
    }

    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            leaf: jsonNode.childCount == 0,
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
                parentCode: jsonNode.parentCode
            }
        }
        return newNode;
    }

    loadNodes() {
        this.loading = true;

        try {
            this.stateAgencyService.getByParentCode("0").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let stateAgencys: StateAgencyModel[] = result.data;

                    for (let stateAgency of stateAgencys) {
                        treeNodes.push(this.json2TreeNode(stateAgency));
                    }

                    this.trees = treeNodes
                    this.treeNodes = treeNodes
                    this.treeNodes = this.trees.slice(this.page - 1, this.page * this.pageSize)
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })

        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loading = false;
    }

    onPageChange() {
        this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
    }

    onNodeExpand(event) {
        this.loading = true;
        const node = event.node;

        try {
            this.stateAgencyService.getByParentCode(node.data.code).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    node.children = [];
                    let stateAgencys: StateAgencyModel[] = result.data;

                    for (let stateAgency of stateAgencys) {
                        if (stateAgency.parentCode === node.data.code)
                            node.children.push(this.json2TreeNode(stateAgency));
                    }

                    this.treeNodes = [...this.treeNodes];
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })

        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loading = false;
    }

    searchData(sortOrder: string, sortBy: string, searchKey: string) {
        this.loading = true;

        try {
            this.stateAgencyService.searchStateAgencies(sortOrder, sortBy, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let stateAgencys: StateAgencyModel[] = result.data;

                    for (let stateAgency of stateAgencys) {
                        treeNodes.push(this.json2TreeNode(stateAgency));
                    }

                    this.treeNodes = treeNodes;
                } else {
                    this.toast.error(result.message);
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
        if (this.searchKey == "")
            this.loadNodes();
        else
            this.searchData(this.sortOrder, this.sortBy, this.searchKey);
    }

    detail(id: string) {

    }

    create() {

    }

    edit(id: string) {

    }

    delete(id: string) {

    }

    submit($event) {

    }

}

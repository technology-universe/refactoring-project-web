import { Component, OnInit, ViewChild } from '@angular/core';
import { AttachedFileTypeService } from '../../shared/services/attached-file-type.service';
import { AttachedFileTypeModel } from '../../shared/models/attached-file-type.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';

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
    sortBy: string = '';
    sortOrder: string = '';

    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    constructor(public attachedFileTypeService: AttachedFileTypeService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

    ngOnInit(): void {
        this.searchData('code', 'asc', '')
    }

    search($event) {
        this.treeTable.filterGlobal($event.search_string, 'contains')
        if ($event.search_string == '') {
            this.expand(this.treeNodes, false)
        }
        else {
            this.expand(this.treeNodes, true)
        }
    }

    expand(event, checked: boolean) {
        event.forEach(element => {
            element.expanded = checked;
            this.expand(element.children, checked);
        });
    }

    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            leaf: jsonNode.childCount == 0,
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
                description: jsonNode.description,
                parentCode: jsonNode.parentCode
            },
            children: jsonNode.children,
            expanded: false
        }
        return newNode;
    }

    searchData(sortOrder: string, sortBy: string, searchKey: string) {
        this.loading = true;
        try {
            this.attachedFileTypeService.getList(sortOrder, sortBy, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let ecoms: AttachedFileTypeModel[] = result.data;
                    this.treeNodes = this.unflatten(ecoms)

                    let treeNodes = this.treeNodes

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

    unflatten(arr) {
        var tree: TreeNode[] = [],
            mappedArr = {},
            arrElem,
            mappedElem;

        for (var i = 0, len = arr.length; i < len; i++) {
            arrElem = arr[i];
            mappedArr[arrElem.code] = arrElem;
            mappedArr[arrElem.code]['children'] = [];
        }

        for (var code in mappedArr) {
            if (mappedArr.hasOwnProperty(code)) {
                mappedElem = mappedArr[code];
                if (mappedElem.parentCode) {
                    let x = mappedArr[mappedElem['parentCode']]['children'].push(this.json2TreeNode(mappedElem));
                }
                else {
                    tree.push(this.json2TreeNode(mappedElem));
                }
            }
        }
        return tree;
    }

}

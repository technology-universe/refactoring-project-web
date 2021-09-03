import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ExImGoodService } from '../../../shared/services/exim-good.service';
import { ExImGoodModel } from '../../../shared/models/exim-good.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/pages/category/shared/utils/tree.service';
import { TreeNodeItem } from '@app/pages/category/shared/utils/tree-node-item';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

    loading: boolean;
    treeNodes: TreeNode[] = [];
    trees: TreeNode[] = []

    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    searchKey: string = "";
    sortBy: string = '';
    sortOrder: string = '';

    page: number = 1;
    pageSize: number = 10;

    listExImGood: ExImGoodModel[] = []

    constructor(public exImGoodService: ExImGoodService, public toast: ToastrService, 
                private routerService: Router, public translate: TranslateService,
                private treeService: TreeService) { }

    ngOnInit(): void {
        this.loadTreeTable();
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
                unit: jsonNode.unit,
                type: jsonNode.type,
                syncDate: jsonNode.syncDate,
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable() {
        this.loading = true;
        this.listExImGood = []
        try {
            this.exImGoodService.getListShow(this.exImGoodService.userId, 'code', 'asc', '').subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listExImGood = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listExImGood.length; i++) {
                        const ecomValue = this.listExImGood[i];
                        let treeNode = this.json2TreeNode(ecomValue);
                        let treeNodeItem = new TreeNodeItem(ecomValue.id, ecomValue.parentId, treeNode);
                        this.treeService.nodeArray.push(treeNodeItem);
                    }

                    this.treeService.buildTree();
                    // this.treeNodes = this.treeService.treeNodes;
                    this.trees = this.treeService.treeNodes
                    
                    this.treeNodes = this.trees.slice(this.page - 1, this.page * this.pageSize )
                    this.treeService.nodeArray = []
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
          this.exImGoodService.search(sortOrder, sortBy, searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              let treeNodes: TreeNode[] = [];
              let exImGoods : ExImGoodModel[] = result.data;
                    
              for (let ecom of exImGoods) {
                  treeNodes.push(this.json2TreeNode(ecom));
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

    onPageChange(){
        this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
    }

    search($event) {
        this.searchKey = $event['search_string'];
        if(this.searchKey == "")
            this.loadTreeTable();
        else
            this.searchData(this.sortOrder, this.sortBy, this.searchKey);
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/3/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/3/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-exim-good-confirmdelete_title";
        this.subTitle = "category-exim-good-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.exImGoodService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));
                    this.page = 1
                    this.loadTreeTable();
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }

        this.deleteModal.close();
    }

    // route to hide component
    hide() {
        this.routerService.navigate(['category/industry-and-trade/3/hide'], { queryParams: {} });
    }
}

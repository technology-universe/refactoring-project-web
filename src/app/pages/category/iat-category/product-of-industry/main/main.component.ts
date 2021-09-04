import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ProductOfIndustryService } from '../../../shared/services/product-of-industry.service';
import { ProductOfIndustryModel } from '../../../shared/models/product-of-industry.model';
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

    listProductOfInd: ProductOfIndustryModel[] = []
    constructor(public productOfIndService: ProductOfIndustryService, public toast: ToastrService, 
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
                syncDate: jsonNode.syncDate,
                unit: jsonNode.unit,
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable() {
        this.loading = true;
        this.listProductOfInd = []
        try {
            this.productOfIndService.getListShow(this.productOfIndService.userId, 'code', 'asc', '').subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listProductOfInd = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listProductOfInd.length; i++) {
                        const ecomValue = this.listProductOfInd[i];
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
          this.productOfIndService.search(sortOrder, sortBy, searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              let treeNodes: TreeNode[] = [];
              let ecoms : ProductOfIndustryModel[] = result.data;
                    
              for (let ecom of ecoms) {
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

    onPageChange() {
        this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
    }

    search($event) {
        this.searchKey = $event['search_string'];
        if (this.searchKey == "")
            this.loadTreeTable();
        else
            this.searchData(this.sortOrder, this.sortBy, this.searchKey);
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/20/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/20/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-product-of-industry-confirmdelete_title";
        this.subTitle = "category-product-of-industry-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.productOfIndService.delete($event).subscribe(rs => {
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
        this.routerService.navigate(['category/industry-and-trade/20/hide'], { queryParams: {} });
    }

}

import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ProductSectorService } from '../../../shared/services/product-sector.service';
import { ProductSectorModel } from '../../../shared/models/product-sector.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '../../../shared/utils/tree-node-item';
import { TreeService } from '../../../shared/utils/tree.service';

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

    listProducts: ProductSectorModel[] = []
    constructor(public productSectorService: ProductSectorService, public toast: ToastrService, 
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
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable() {
        this.loading = true;
        this.listProducts = []
        try {
            this.productSectorService.getListShow(this.productSectorService.userId, 'code', 'asc', '').subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listProducts = result.data;
                    this.treeService.nodeArray = []
                    this.treeService.treeNodes = []
                    for (let i = 0; i < this.listProducts.length; i++) {
                        const ecomValue = this.listProducts[i];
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

    onPageChange(){
        this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
    }

    searchData(sortOrder: string, sortBy: string, searchKey: string) {
        this.loading = true;

        try {
          this.productSectorService.get_list(sortOrder, sortBy, searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              let treeNodes: TreeNode[] = [];
              let prods : ProductSectorModel[] = result.data;
                    
              for (let prod of prods) {
                  treeNodes.push(this.json2TreeNode(prod));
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
        if(this.searchKey == "")
            this.loadTreeTable();
        else
            this.searchData(this.sortOrder, this.sortBy, this.searchKey);
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/2/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/2/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-product-sector-confirmdelete_title";
        this.subTitle = "category-product-sector-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.productSectorService.delete($event).subscribe(rs => {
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

    hide() {
        this.routerService.navigate(['category/industry-and-trade/2/hide'], { queryParams: {} });
    }
}

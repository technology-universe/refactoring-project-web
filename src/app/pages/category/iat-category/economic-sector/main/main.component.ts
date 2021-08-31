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
import { TreeService } from '@app/pages/indicators/shared/utils/tree.service';
import { TreeNodeItem } from '@app/pages/indicators/shared/utils/tree-node-item';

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
  
    constructor(public economicSectorService: EconomicSectorService, public toast: ToastrService, 
        private routerService: Router, public translate: TranslateService,
        private treeService: TreeService,) { }

    ngOnInit(): void {
        this.treeNodes = []
        this.loadTreeTable();
    }

    // json2TreeNode(jsonNode: any) : TreeNode {
    //     let newNode : TreeNode = {
    //         leaf: jsonNode.childCount == 0,
    //         data: {
    //             id: jsonNode.id,
    //             code: jsonNode.code,
    //             name: jsonNode.name,
    //             parentCode: jsonNode.parentCode,
    //             show: jsonNode.show
    //         }
    //     }
    //     return newNode;
    // }

    // loadNodes(){
    //     this.loading = true;

    //     try {
    //         this.economicSectorService.getByParentCode("0").subscribe(rs => {
    //             let result = rs as ApiReturnModel;
    //             if (result.code == 0) {
    //                 let treeNodes : TreeNode[] = [];
    //                 let ecoms : EconomicSectorModel[] = result.data;
                    
    //                 for (let ecom of ecoms) {
    //                     treeNodes.push(this.json2TreeNode(ecom));
    //                 }
    //                 this.trees = treeNodes
    //                 this.treeNodes = this.trees.slice(this.page - 1, this.page * this.pageSize )
    //             } else {
    //                 this.toast.error(result.message);
    //             }
    //         }, error => {
    //             this.toast.error(error.statusText);
    //         })

    //     } catch (error) {
    //         this.toast.error(error.statusText);
    //     }
    //     this.loading = false;
    // }

    // onNodeExpand(event) {
    //     this.loading = true;
    //     const node = event.node;
        
    //     try {
    //         this.economicSectorService.getByParentCode(node.data.code).subscribe(rs => {
    //             let result = rs as ApiReturnModel;
    //             if (result.code == 0) {
    //                 node.children = [];
    //                 let ecoms : EconomicSectorModel[] = result.data;
                    
    //                 for (let ecom of ecoms) {
    //                     node.children.push(this.json2TreeNode(ecom));
    //                 }

    //                 this.treeNodes = [...this.treeNodes];
    //             } else {
    //                 this.toast.error(result.message);
    //             }
    //         }, error => {
    //             this.toast.error(error.statusText);
    //         })

    //     } catch (error) {
    //         this.toast.error(error.statusText);
    //     }
    //     this.loading = false;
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
                show: jsonNode.show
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
            this.economicSectorService.getListShow(this.economicSectorService.userId, 'code', 'asc', '').subscribe(async rs => {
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
                    this.treeNodes = this.treeService.treeNodes;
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
          this.economicSectorService.search(sortOrder, sortBy, searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              let treeNodes: TreeNode[] = [];
              let ecoms : EconomicSectorModel[] = result.data;
                    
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
        this.routerService.navigate(['category/industry-and-trade/1/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/1/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-economic-sector-confirmdelete_title";
        this.subTitle = "category-economic-sector-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.economicSectorService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));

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
        this.routerService.navigate(['category/industry-and-trade/1/hide'], { queryParams: {} });
    }
}

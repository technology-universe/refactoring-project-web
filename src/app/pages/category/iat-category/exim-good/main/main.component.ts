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

    constructor(public exImGoodService: ExImGoodService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

    ngOnInit(): void {
        this.loadNodes();
    }

    json2TreeNode(jsonNode: any) : TreeNode {
        let newNode : TreeNode = {
            leaf: false,
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
                parentCode: jsonNode.parentCode,
                type: jsonNode.type,
                show: jsonNode.show,
            }
        }
        return newNode;
    }

    loadNodes(){
        this.loading = true;

        try {
            this.exImGoodService.getByParentCode("0").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes : TreeNode[] = [];
                    let eximGoods : ExImGoodModel[] = result.data;
                    
                    for (let ex of eximGoods) {
                        treeNodes.push(this.json2TreeNode(ex));
                    }
                    
                    this.trees = treeNodes
                    this.treeNodes = treeNodes
                    this.treeNodes = this.trees.slice(this.page - 1, this.page * this.pageSize )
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

    onNodeExpand(event) {
        this.loading = true;
        const node = event.node;
        
        try {
            this.exImGoodService.getByParentCode(node.data.code).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    node.children = [];
                    let eximGoods : ExImGoodModel[] = result.data;
                    
                    for (let ex of eximGoods) {
                        if(ex.parentCode === node.data.code)
                            node.children.push(this.json2TreeNode(ex));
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
          this.exImGoodService.search(sortOrder, sortBy, searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              let treeNodes: TreeNode[] = [];
              let eximGoods : ExImGoodModel[] = result.data;
                    
              for (let ex of eximGoods) {
                  treeNodes.push(this.json2TreeNode(ex));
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
            this.loadNodes();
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
        this.loadNodes();
    }

}

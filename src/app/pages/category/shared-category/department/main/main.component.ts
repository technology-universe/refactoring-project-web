import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';

import { DepartmentModel } from '../../../shared/models/department.model';
import { DepartmentService } from '../../../shared/services/department.service';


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
  
    constructor(public service: DepartmentService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

    ngOnInit(): void {
        this.loadNodes();
    }

    json2TreeNode(jsonNode: any) : TreeNode {
        let newNode : TreeNode = {
            leaf: jsonNode.childCount == 0,
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
                show: jsonNode.show
            }
        }
        return newNode;
    }

    loadNodes(){
        this.loading = true;

        try {
            this.service.getByParentId('0').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes : TreeNode[] = [];
                    let departments : DepartmentModel[] = result.data;
                    
                    for (let department of departments) {
                        treeNodes.push(this.json2TreeNode(department));
                    }
                    this.trees = treeNodes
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
            this.service.getByParentId(node.data.id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    node.children = [];
                    let departments : DepartmentModel[] = result.data;
                    
                    for (let department of departments) {
                        node.children.push(this.json2TreeNode(department));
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
          this.service.search(sortOrder, sortBy, searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              let treeNodes: TreeNode[] = [];
              let departments : DepartmentModel[] = result.data;
                    
              for (let department of departments) {
                  treeNodes.push(this.json2TreeNode(department));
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
        this.routerService.navigate(['category/shared/7/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/shared/7/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-economic-sector-confirmdelete_title";
        this.subTitle = "category-economic-sector-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.service.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));

                    this.loadNodes();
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

}

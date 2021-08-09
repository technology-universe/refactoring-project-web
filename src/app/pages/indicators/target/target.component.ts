import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TargetModel } from '../shared/models/target.model';
import { TargetService } from '../shared/services/target.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

@Component({
  selector: 'app-target',
  templateUrl: './target.component.html',
  styleUrls: ['./target.component.scss']
})
export class TargetComponent implements OnInit {
  targets: TargetModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = '';

  loading: boolean;
  treeNodes: TreeNode[] = [];
  trees: TreeNode[] = []

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(private router: Router, private service: TargetService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadNodes();
  }

  searchData(sortOrder: string, sortBy: string, searchKey: string) {

  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    this.searchData(this.sortOrder, this.sortBy, this.searchKey);
  }

  create() {
    this.routerService.navigate(['indicators/target/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['indicators/target/update', id], { queryParams: {} });
  }

  delete(id: string) {
    this.title = "indicator-target-confirmdelete_title";
    this.subTitle = "indicator-target-confirmdelete_subtitle";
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


  json2TreeNode(jsonNode: any): TreeNode {
    let newNode: TreeNode = {
      leaf: jsonNode.childCount == 0,
      data: {
        id: jsonNode.id,
        name: jsonNode.name,
        description: jsonNode.description,
        show: jsonNode.show,
      }
    }
    return newNode;
  }

  loadNodes() {
    this.loading = true;

    try {
      this.service.getByParentId("0").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let treeNodes: TreeNode[] = [];
          let targets: TargetComponent[] = result.data;

          for (let target of targets) {
            treeNodes.push(this.json2TreeNode(target));
          }

          this.trees = treeNodes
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
          let departments: TargetModel[] = result.data;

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

}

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
    this.loadData();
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

  delete(id: string){
    this.title = "category-business-admstr-unit-type-confirmdelete_title";
    this.subTitle = "category-business-admstr-unit-type-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event){

  }


  json2TreeNode(jsonNode: any) : TreeNode {
    let newNode : TreeNode = {
        leaf: jsonNode.childCount == 0,
        data: {
            id: jsonNode.id,
            name: jsonNode.name,
            description: jsonNode.description,
        }
    }
    return newNode;
  }

  loadData() {
    //this.targets = this.service.getList();
    this.targets = this.service.getByParentId(null);

    for (let target of this.targets) {
      this.treeNodes.push(this.json2TreeNode(target));
    }

  }

  onNodeExpand(event) {
    this.loading = true;
    const node = event.node;

    node.children = [];
    let targets : TargetModel[] = this.service.getByParentId(node.data.id);
    
    for (let target of targets) {
        node.children.push(this.json2TreeNode(target));
    }

    this.treeNodes = [...this.treeNodes];

    this.loading = false;
  }
  
  onPageChange(){

  }

}

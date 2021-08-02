import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  targetId: string;
  activeUrl: string = "";
  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  targetDetail: TargetModel;

  loading: boolean;
  treeNodes: TreeNode[] = [];
  trees: TreeNode[] = [];
  hideTree: boolean;
  selectedNode: TreeNode;
  targets: TargetModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  constructor(public service: TargetService, public toast: ToastrService
      , private routerService: Router
      , public activatedRoute: ActivatedRoute
      , public translate: TranslateService) {
      this.activatedRoute.params.subscribe(params => {
          this.targetId = params.id;
      })
      this.routerService.events.subscribe((val) => {
          if (val instanceof NavigationEnd) {
              this.activeUrl = val.url;
              if (this.activeUrl.includes("/create")) this.isCreatePage = true;
              else this.isCreatePage = false;
          }
      })

      this.hideTree = true;
  }

  ngOnInit(): void {
      this.actionFormGroup = new FormGroup({
          id: new FormControl(''),
          name: new FormControl('', [Validators.required]),
          description: new FormControl(''),
          parentText: new FormControl('')
      });
      this.checkUrl();
      if (!this.isCreatePage && this.targetId) {
          this.loadData();
      }

      this.loadNodes();
  }

  get id() {
      return this.actionFormGroup.get('id');
  }

  get code() {
      return this.actionFormGroup.get('code');
  }

  get name() {
      return this.actionFormGroup.get('name');
  }

  get description() {
    return this.actionFormGroup.get('description');
}

  get show() {
      return this.actionFormGroup.get('show');
  }

  get actionFormGroupComtrol() {
      return this.actionFormGroup.controls;
  }

  checkUrl() {
      this.activeUrl = this.routerService.url;
      if (this.activeUrl.includes("/create")) this.isCreatePage = true;
      else this.isCreatePage = false;
  }
  
  loadData() {
    this.targetDetail = this.service.getDetail(this.targetId);

    this.actionFormGroup.setValue({
        "id": this.targetDetail.id,
        "name": this.targetDetail.name,
        "description": '',
        "parentText": ""
    });

  }

  back() {
      this.routerService.navigate(['indicators/target/'], { queryParams: {} });
  }

  submit() {

  }


  delete(id: string){

  }
  edit(id: string){ }


  onNodeExpand(event) {
    const node = event.node;

    node.children = [];
    let targets : TargetModel[] = this.service.getByParentId(node.data.id);
    
    for (let target of targets) {
        node.children.push(this.json2TreeNode(target));
    }

    this.treeNodes = [...this.treeNodes];
  }
  
  onPageChange(){

  }




  json2TreeNode(jsonNode: any) : TreeNode {
    let newNode : TreeNode = {
        leaf: jsonNode.childCount == 0,
        data: {
            id: jsonNode.id,
            name: jsonNode.name,
            description: '',
        }
    }
    return newNode;
  }

  loadNodes(){
    this.targets = this.service.getByParentId(null);

    for (let target of this.targets) {
      this.treeNodes.push(this.json2TreeNode(target));
    }
  }

  onNodeSelect(event){
    this.actionFormGroup.patchValue({
        "parentText": event.node.data.code + ": " + event.node.data.name
    });
    this.hideTree = true;
    }

    onNodeUnselect(event){
        this.deleteNodeSelect();
    }

    deleteNodeSelect(){
        this.actionFormGroup.patchValue({
            "parentText": ""
        });
        this.hideTree = true;
        this.selectedNode = null;
    }
}

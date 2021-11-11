import { Component, Injectable, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { TargetPlanningModel } from '../../shared/models/target-planning.model';
import { TargetPlanningService } from '../../shared/services/target-planning.service';

@Component({
  selector: 'app-target-planning-create',
  templateUrl: './target-planning-create.component.html',
  styleUrls: ['./target-planning-create.component.scss']
})
export class TargetPlanningCreateComponent implements OnInit {

  @ViewChild('modal') private modalContent: TemplateRef<TargetPlanningCreateComponent>
  private modalRef: NgbModalRef
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  targetId: string;
  targetDetail: TargetPlanningModel;
  planningId: string;
  classCode: string;

  activeUrl: string = "";
  isCreatePage: boolean;
  actionFormGroup: FormGroup;

  treeNodes: TreeNode[] = [];
  treeService: TreeService;
  hideTree: boolean;
  selectedNode: TreeNode;
  //targets: TargetPlanningModel[] = [];

  constructor(private targetPlanningService: TargetPlanningService

    , private modalService: NgbModal
    , public toast: ToastrService
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.resetForm();
    this.hideTree = true;
  }

  resetForm() {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      code: new FormControl('', [Validators.required, Validators.minLength(1), Validators.maxLength(20)]),
      name: new FormControl('', [Validators.required]),
      description: new FormControl(''),
      note: new FormControl(''),

      parentId: new FormControl(''),
      parentText: new FormControl(''),
    });
  }

  open() {
    this.modalRef = this.modalService.open(this.modalContent)
    this.modalRef.result.then()
  }

  close() {
    this.modalRef.close();
    this.passEntry.emit();
  }

  get id() {
    return this.actionFormGroup.get('id');
  }

  get name() {
    return this.actionFormGroup.get('name');
  }

  get description() {
    return this.actionFormGroup.get('description');
  }

  get note() {
    return this.actionFormGroup.get('note');
  }

  get parentId() {
    return this.actionFormGroup.get('parentId');
  }

  get parentText() {
    return this.actionFormGroup.get('parentText');
  }

  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>await this.targetPlanningService.getDetail(this.targetId).toPromise();
      if (result.code == 0) {
        this.targetDetail = result.data;

        this.actionFormGroup.setValue({
          "id": this.targetDetail.id,
          "code": this.targetDetail.code,
          "name": this.targetDetail.name,
          "description": this.targetDetail.description,
          "note": this.targetDetail.note,

          "parentId": this.targetDetail.parentId ? this.targetDetail.parentId : null,
          "parentText": '',
        });        
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  submit() {
    const form = this.actionFormGroup.value;
    let data = form as TargetPlanningModel;

    data.parentId = data.parentId == '' ? null : data.parentId;

    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "code": data.code,
          "name": data.name,
          "description": data.description,
          "note": data.note,

          "parentId": data.parentId,
          "planningId": this.planningId,
          "classCode": this.classCode
        }

        this.targetPlanningService.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));

            this.close();
          } else {
            this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    } else {
      // Cập nhật
      try {
        this.targetPlanningService.update(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("update-success"));

            this.close();
          } else {
            this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }

  json2TreeNode(jsonNode: any): TreeNode {
    let newNode: TreeNode = {
      leaf: jsonNode.childCount == 0,
      data: {
        id: jsonNode.id,
        code: jsonNode.code,
        name: jsonNode.name,
        description: jsonNode.description,
      }
    }
    return newNode;
  }

  async loadNodes() {
    try {
      const result = <ApiReturnModel>await this.targetPlanningService.getListByPlan(this.planningId, this.classCode).toPromise();
      if (result.code == 0) {
        let targets: TargetPlanningModel[] = result.data;

        this.treeService = new TreeService();
        this.treeService.expandAll = false;
        targets.forEach(x => {
          let treeNode = this.json2TreeNode(x);
          let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
          this.treeService.nodeArray.push(treeNodeItem);
        });
        this.treeService.buildTree();

        this.treeNodes = this.treeService.treeNodes;

        // ParentText
        if(this.targetDetail && this.targetDetail.parentId) {
          this.actionFormGroup.patchValue({
            "parentText": targets.find(x => x.id == this.targetDetail.parentId).name
          });
        }

      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onNodeSelect(event) {
    this.actionFormGroup.patchValue({
      "parentId": event.node.data.id,
      "parentText": event.node.data.name
    });
    
    this.hideTree = true;
    this.selectedNode = null;
  }

  onNodeUnselect(event) {
    this.deleteNodeSelect();
  }

  deleteNodeSelect() {
    this.actionFormGroup.patchValue({
      "parentId": "",
      "parentText": ""
    });
    this.hideTree = true;
    this.selectedNode = null;
  }

}

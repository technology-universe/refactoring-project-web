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

import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';
import { UnitModel } from '../../../category/shared/models/unit.model';
import { UnitService } from '../../../category/shared/services/unit.service';
import { IconModel } from '../../shared/models/icon.model';
import { IconService } from '../../shared/services/icon.service';

@Component({
  selector: 'app-target-create-modal',
  templateUrl: './target-create-modal.component.html',
  styleUrls: ['./target-create-modal.component.scss']
})
export class TargetCreateModalComponent implements OnInit {

  @ViewChild('modal') private modalContent: TemplateRef<TargetCreateModalComponent>
  private modalRef: NgbModalRef
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  targetId: string;
  planId: string;
  report: string

  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  targetDetail: TargetModel;

  treeNodes: TreeNode[] = [];
  treeService: TreeService;
  hideTree: boolean;
  selectedNode: TreeNode;
  targets: TargetModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  units: UnitModel[] = [];
  icons: IconModel[] = [];
  valueUnitName: string;
  amountUnitName: string;

  constructor(private modalService: NgbModal
    , private unitService: UnitService
    , private iconService: IconService

    , public toast: ToastrService
    , public service: TargetService
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadUnit();
    this.loadIcon();
    this.resetForm();
    this.hideTree = true;
  }

  resetForm(){
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      description: new FormControl(''),
      iconId: new FormControl(''),
      
      valueUnitId: new FormControl('', [Validators.required]),
      valueTarget: new FormControl(''),
      valueForecast: new FormControl(''),
      
      amountUnitId: new FormControl(''),
      amountTarget: new FormControl(''),
      amountForecast: new FormControl(''),

      parentId: new FormControl(''),
      parentText: new FormControl(''),
      planId: new FormControl(''),
    });

    this.valueUnitName = "";
    this.amountUnitName = "";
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

  get parentId() {
    return this.actionFormGroup.get('parentId');
  }

  get parentText() {
    return this.actionFormGroup.get('parentText');
  }

  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadUnit() {
    try {
      const result = <ApiReturnModel>await this.unitService.getList().toPromise();
      if (result.code == 0) {
        this.units = result.data;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  async loadIcon() {
    try {
      const result = <ApiReturnModel>await this.iconService.getList().toPromise();
      if (result.code == 0) {
        this.icons = result.data;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>await this.service.getDetail(this.targetId).toPromise();
      if (result.code == 0) {
        this.targetDetail = result.data;

        this.actionFormGroup.setValue({
          "id": this.targetDetail.id,
          "name": this.targetDetail.name,
          "description": this.targetDetail.description,
          "iconId": this.targetDetail.iconId ? this.targetDetail.iconId : null,
          
          "valueUnitId": this.targetDetail.valueUnitId, 
          "valueTarget": this.targetDetail.valueTarget,
          "valueForecast": this.targetDetail.valueForecast,

          "amountUnitId": this.targetDetail.amountUnitId ? this.targetDetail.amountUnitId : null,
          "amountTarget": this.targetDetail.amountTarget,
          "amountForecast": this.targetDetail.amountForecast,
          
          "parentId": this.targetDetail.parentId ? this.targetDetail.parentId : null,
          "parentText": this.targetDetail.parent == null ? "" : this.targetDetail.parent.name,
          "planId": this.targetDetail.planId
        });

        this.valueUnitName = this.units.find(x => x.id == this.targetDetail.valueUnitId).name;
        if(this.targetDetail.amountUnitId) {
          this.amountUnitName = this.units.find(x => x.id == this.targetDetail.amountUnitId).name;
        }
        
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }



  submit() {
    const form = this.actionFormGroup.value;
    let data = form as TargetModel;

    data.parentId = data.parentId == '' ? null : data.parentId;
    data.amountUnitId = data.amountUnitId == '' ? null : data.amountUnitId;
    data.planId = this.planId;

    if(!data.valueUnitId) {
      this.toast.error("Bạn chưa chọn đơn vị tính của trị giá");
      return;
    }

    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "name": data.name,
          "description": data.description,
          "show": "1",

          "valueUnitId": data.valueUnitId,
          "valueTarget": data.valueTarget,
          "valueForecast": data.valueForecast,

          "amountUnitId": data.amountUnitId,
          "amountTarget": data.amountTarget,
          "amountForecast": data.amountForecast,
          
          "parentId": data.parentId,
          "planid": this.planId
        }

        this.service.create(reqObjectData).subscribe(rs => {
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
        this.service.update(data).subscribe(rs => {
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
        name: jsonNode.name,
        description: '',
        valueUnitId: jsonNode.valueUnitId,
        amountUnitId: jsonNode.amountUnitId
      }
    }
    return newNode;
  }

  loadNodes() {
    try {
      this.service.getByPlanId(this.planId, '').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let targets: TargetModel[] = result.data;

          this.treeService = new TreeService();
          this.treeService.expandAll = false;
          targets.forEach(x => {
              let treeNode = this.json2TreeNode(x);
              let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
              this.treeService.nodeArray.push(treeNodeItem);
          });
          this.treeService.buildTree();

          this.treeNodes = this.treeService.treeNodes;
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

  onNodeSelect(event) {
    this.actionFormGroup.patchValue({
      "parentId": event.node.data.id,
      "parentText": event.node.data.name
    });
    
    if(event.node.data.valueUnitId) {
      this.actionFormGroup.patchValue({
        "valueUnitId": event.node.data.valueUnitId,
      });

      this.onValueUnitChange(event.node.data.valueUnitId);
    }

    if(event.node.data.amountUnitId) {
      this.actionFormGroup.patchValue({
        "amountUnitId": event.node.data.amountUnitId,
      });

      this.onAmountUnitChange(event.node.data.amountUnitId);
    }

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

  onValueUnitChange(unitId: string) {
    this.valueUnitName = this.units.find(x => x.id == unitId).name;
  }

  onAmountUnitChange(unitId: string) {
    this.amountUnitName = this.units.find(x => x.id == unitId).name;
  }

}

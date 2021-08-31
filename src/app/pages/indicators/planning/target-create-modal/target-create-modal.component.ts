import { Component, Injectable, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { TreeService } from '../../shared/utils/tree.service';
import { TreeNodeItem } from '../../shared/utils/tree-node-item';
import { TreeNode } from 'primeng/api';

import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';
import { UnitModel } from '../../../category/shared/models/unit.model';
import { UnitService } from '../../../category/shared/services/unit.service';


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

  activeUrl: string = "";
  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  targetDetail: TargetModel;

  loading: boolean;
  treeNodes: TreeNode[] = [];
  treeService: TreeService;
  //trees: TreeNode[] = [];
  hideTree: boolean;
  selectedNode: TreeNode;
  targets: TargetModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  units: UnitModel[] = [];


  constructor(private modalService: NgbModal
    , private unitService: UnitService

    , public toast: ToastrService
    , public service: TargetService
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadUnit();
    this.resetForm();
    this.hideTree = true;
  }

  resetForm(){
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      description: new FormControl(''),
      unitId: new FormControl('', [Validators.required]),
      amountUnitId: new FormControl('', [Validators.required]),
      targetValue: new FormControl(''),
      targetValueUnitId: new FormControl(''),
      forecast: new FormControl(''),
      forecastUnitId: new FormControl(''),      
      parentId: new FormControl(''),
      parentText: new FormControl(''),
      planId: new FormControl(''),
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

  get targetValue() {
    return this.actionFormGroup.get('targetValue');
  }

  get forecast() {
    return this.actionFormGroup.get('forecast');
  }

  get unitId() {
    return this.actionFormGroup.get('unitId');
  }

  get amountUnitId() {
    return this.actionFormGroup.get('amountUnitId');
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

  loadUnit() {
    try {
      this.unitService.getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.units = result.data;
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

  loadData() {
    try {
      this.service.getDetail(this.targetId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.targetDetail = result.data;

          this.actionFormGroup.setValue({
            "id": this.targetDetail.id,
            "name": this.targetDetail.name,
            "description": this.targetDetail.description,
            "unitId": this.targetDetail.unitId,
            "amountUnitId": this.targetDetail.amountUnitId,
            "targetValue": this.targetDetail.targetValue,
            "targetValueUnitId": this.targetDetail.targetValueUnitId,
            "forecast": this.targetDetail.forecast,
            "forecastUnitId": this.targetDetail.forecastUnitId,
            "parentId": this.targetDetail.parentId,
            "parentText": this.targetDetail.parent == null ? "" : this.targetDetail.parent.name,
            "planId": this.targetDetail.planId
          });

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



  submit() {
    const form = this.actionFormGroup.value;
    let data = form as TargetModel;

    data.parentId = data.parentId == '' ? null : data.parentId;
    data.amountUnitId = data.amountUnitId == '' ? null : data.amountUnitId;
    data.planId = this.planId;

    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "name": data.name,
          "description": data.description,
          "unitId": data.unitId,
          "amountUnitId": data.amountUnitId,
          "show": "1",
          "targetValue": data.targetValue,
          "targetValueUnitId": data.targetValueUnitId,
          "forecast": data.forecast,
          "forecastUnitId": data.forecastUnitId,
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
      }
    }
    return newNode;
  }

  loadNodes() {
    this.loading = true;

    try {
      this.service.getByPlanId(this.planId).subscribe(rs => {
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
    this.loading = false;
  }

  onNodeSelect(event) {
    this.actionFormGroup.patchValue({
      "parentId": event.node.data.id,
      "parentText": event.node.data.name
    });
    this.hideTree = true;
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
    this.actionFormGroup.patchValue({
      "targetValueUnitId": unitId,
      "forecastUnitId": unitId
    });
  }

}

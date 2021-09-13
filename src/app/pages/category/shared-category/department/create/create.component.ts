import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';

import { DepartmentModel } from '../../../shared/models/department.model';
import { DepartmentService } from '../../../shared/services/department.service';
import { DepartmentModule } from '../department.module';


@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  _id: string;
  _detail: DepartmentModel;
  activeUrl: string = "";
  isCreatePage: boolean;
  actionFormGroup: FormGroup;

  // PrimeNG TreeTable trong combobox
  hideTree: boolean;
  loading: boolean;
  treeNodes: TreeNode[] = [];
  selectedNode: TreeNode;
  isShow: boolean;
  showValue: string;

  constructor(public service: DepartmentService, public toast: ToastrService
    , private routerService: Router
    , public activatedRoute: ActivatedRoute
    , public translate: TranslateService) {
    this.activatedRoute.params.subscribe(params => {
      this._id = params.id;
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
      code: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required]),
      parentId: new FormControl(''),
      parentText: new FormControl(''),
    });
    this.checkUrl();
    if (!this.isCreatePage && this._id) {
      this.loadData();
    }
    else {
      this.showValue = '1';
      this.isShow = true;
    }
    this.loadNodes();
  }

  get id() {
    return this.actionFormGroup.get('id');
  }

  get code() {
    return this.actionFormGroup.get('name');
  }

  get name() {
    return this.actionFormGroup.get('name');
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

  checkUrl() {
    this.activeUrl = this.routerService.url;
    if (this.activeUrl.includes("/create")) this.isCreatePage = true;
    else this.isCreatePage = false;
  }

  loadData() {
    try {
      this.service.getDetail(this._id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._detail = result.data;

          this.actionFormGroup.setValue({
            "id": this._detail.id,
            "code": this._detail.code,
            "name": this._detail.name,
            "parentId": this._detail.parentId,
            "parentText": this._detail.parent == null ? "" : (this._detail.parent.code + ": " + this._detail.parent.name),
          });
          this.showValue = this._detail.show
          if (this.showValue == '0'){
            this.isShow = false;
          }
          else {
            this.isShow = true
          }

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

  back() {
    this.routerService.navigate(['category/shared/7/'], { queryParams: {} });
  }

  submit() {
    const form = this.actionFormGroup.value;
    let data = form as DepartmentModel;
    data.parentId = data.parentId == '' ? null : data.parentId;
    data.show = this.showValue
    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "code": data.code,
          "name": data.name,
          "parentId": data.parentId,
          "show": this.showValue
        }

        this.service.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));

            this.routerService.navigate(['/category/shared/7'], {});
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

            this.routerService.navigate(['/category/shared/7'], {});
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

  // DropDown Tree
  json2TreeNode(jsonNode: any): TreeNode {
    let newNode: TreeNode = {
      leaf: false,
      data: {
        id: jsonNode.id,
        code: jsonNode.code,
        name: jsonNode.name,
      }
    }
    return newNode;
  }

  loadNodes() {
    this.loading = true;

    try {
      this.service.getByParentId('0').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let treeNodes: TreeNode[] = [];
          let departments: DepartmentModel[] = result.data;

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

  onNodeExpand(event) {
    const node = event.node;

    try {
      this.service.getByParentId(node.data.code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          node.children = [];
          let departments: DepartmentModel[] = result.data;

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
  }

  onNodeSelect(event) {
    this.actionFormGroup.patchValue({
      "parentCode": event.node.data.code,
      "parentId": event.node.data.id,
      "parentText": event.node.data.code + ": " + event.node.data.name
    });
    this.hideTree = true;
  }

  onNodeUnselect(event) {
    this.deleteNodeSelect();
  }

  deleteNodeSelect() {
    this.actionFormGroup.patchValue({
      "parentCode": "",
      "parentId": "",
      "parentText": ""
    });
    this.hideTree = true;
    this.selectedNode = null;
  }

  toggleShow(){
    this.isShow = !this.isShow;
    if (this.isShow == true){
      this.showValue = '1';
    }
    else {
      this.showValue = '0';
    }
  }
}

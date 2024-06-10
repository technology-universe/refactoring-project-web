import {
  Component,
  Output,
  OnInit,
  TemplateRef,
  ViewChild,
  EventEmitter,
} from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@env/environment';
import { Constant } from '@core/constant/api-main/Constant';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { PlanTargetModel } from '../../../shared/models/plan-target.model';
import { PlanTargetService } from '../../../shared/services/plan-target.service';
import { UnitModel } from '../../../../category/shared/models/unit.model';
import { UnitService } from '../../../../category/shared/services/unit.service';
import { IconModel } from '../../../shared/models/icon.model';
import { IconService } from '../../../shared/services/icon.service';
import { ReportModel } from '../../../shared/models/report.model';
import { ParentTargetCreateComponent } from '../parent-target-create/parent-target-create.component';

@Component({
  selector: 'app-plan-target-create',
  templateUrl: './plan-target-create.component.html',
  styleUrls: ['./plan-target-create.component.scss'],
})
export class PlanTargetCreateComponent implements OnInit {
  @ViewChild(ParentTargetCreateComponent)
  private parentTargetCreateComponent: ParentTargetCreateComponent;

  apiUrl = environment.MAIN_API_URL;
  folder = Constant.INDICATOR_ICON_DOWNLOAD.replace('{id}', '');

  @ViewChild('modalPlanTarget')
  private modalContent: TemplateRef<PlanTargetCreateComponent>;
  private modalRef: NgbModalRef;
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  planTargetId: string;
  planTargetDetail: PlanTargetModel;
  report: ReportModel;

  treeNodes: TreeNode[] = [];
  treeService: TreeService;
  hideTree: boolean;
  selectedNode: TreeNode;
  planTargets: PlanTargetModel[] = [];

  units: UnitModel[] = [];
  icons: IconModel[] = [];
  hideIcon: boolean;
  valueUnitName: string;
  amountUnitName: string;

  file: File;
  isUpload: boolean;

  searchKey: string = '';
  sortBy: string = '';
  sortOrder: string = '';

  constructor(
    private planTargetService: PlanTargetService,
    private unitService: UnitService,
    private iconService: IconService,

    private modalService: NgbModal,
    private http: HttpClient,
    private toast: ToastrService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadUnit();
    //this.loadIcon();
    this.resetForm();
    this.hideTree = true;
    this.hideIcon = true;
    this.isUpload = false;
  }

  resetForm() {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      description: new FormControl(''),
      order: new FormControl(''),

      valueUnitId: new FormControl('', [Validators.required]),
      valueTarget: new FormControl(''),
      valueForecast: new FormControl(''),

      amountUnitId: new FormControl(''),
      amountTarget: new FormControl(''),
      amountForecast: new FormControl(''),

      iconId: new FormControl(''),
      iconImage: new FormControl(''),
      parentId: new FormControl(''),
      parentText: new FormControl(''),
      reportId: new FormControl(''),
    });
  }

  resetView() {
    this.valueUnitName = '';
    this.amountUnitName = '';

    this.hideTree = true;
    this.hideIcon = true;
    this.file = null;
    this.isUpload = false;
  }

  open() {
    this.modalRef = this.modalService.open(this.modalContent);
    this.modalRef.result.then();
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

  get iconId() {
    return this.actionFormGroup.get('iconId');
  }

  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadUnit() {
    try {
      const result = <ApiReturnModel>(
        await this.unitService.getList('', '', '').toPromise()
      );
      if (result.code == 0) {
        this.units = result.data;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async loadIcon() {
    try {
      const result = <ApiReturnModel>(
        await this.iconService
          .search(
            '2',
            this.report.reportId ? this.report.reportId : 'description',
            'asc',
            '',
            ''
          )
          .toPromise()
      );
      if (result.code == 0) {
        this.icons = result.data.filter((x) => x.show == '1');
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>(
        await this.planTargetService.getDetail(this.planTargetId).toPromise()
      );
      if (result.code == 0) {
        this.planTargetDetail = result.data;

        this.actionFormGroup.setValue({
          id: this.planTargetDetail.id,
          name: this.planTargetDetail.name,
          description: this.planTargetDetail.description ?? '',
          order: this.planTargetDetail.order,

          valueUnitId: this.planTargetDetail.valueUnitId
            ? this.planTargetDetail.valueUnitId
            : null,
          valueTarget: this.planTargetDetail.valueTarget
            ? this.planTargetDetail.valueTarget
            : '',
          valueForecast: this.planTargetDetail.valueForecast
            ? this.planTargetDetail.valueForecast
            : '',

          amountUnitId: this.planTargetDetail.amountUnitId
            ? this.planTargetDetail.amountUnitId
            : null,
          amountTarget: this.planTargetDetail.amountTarget
            ? this.planTargetDetail.amountTarget
            : '',
          amountForecast: this.planTargetDetail.amountForecast
            ? this.planTargetDetail.amountForecast
            : '',

          iconId: this.planTargetDetail.iconId
            ? this.planTargetDetail.iconId
            : null,
          iconImage: this.planTargetDetail.icon
            ? this.planTargetDetail.icon.description
            : null,
          parentId: this.planTargetDetail.parentId
            ? this.planTargetDetail.parentId
            : null,
          parentText: this.planTargetDetail.parent
            ? this.planTargetDetail.parent.name
            : '',
          reportId: this.planTargetDetail.reportId,
        });

        if (this.planTargetDetail.valueUnitId) {
          this.valueUnitName = this.units.find(
            (x) => x.id == this.planTargetDetail.valueUnitId
          ).name;
        }
        if (this.planTargetDetail.amountUnitId) {
          this.amountUnitName = this.units.find(
            (x) => x.id == this.planTargetDetail.amountUnitId
          ).name;
        }
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  openCreateParentTargetModal($event) {
    this.parentTargetCreateComponent.open();
  }

  async submit() {		
    this.toast.info('Tính năng đang trong quá trình phát triển');
		return;
    // try {
    //   const form = this.actionFormGroup.value;
    //   let data = form as PlanTargetModel;

    //   data.name = data.name.trim().replace(/ +(?= )/g, '');
    //   data.parentId = data.parentId == '' ? null : data.parentId;
    //   data.iconId = data.iconId == '' ? null : data.iconId;
    //   data.valueUnitId = data.valueUnitId == '' ? null : data.valueUnitId;
    //   data.amountUnitId = data.amountUnitId == '' ? null : data.amountUnitId;
    //   data.type = '2';
    //   data.reportId = this.report.id;

    //   if (!data.name || data.name == '') {
    //     this.toast.error(
    //       'Tên chỉ tiêu công thương phải có độ dài từ 1 đến 1024!'
    //     );
    //     return;
    //   }

    //   if (!data.valueUnitId) {
    //     this.toast.error('Đơn vị tính là bắt buộc!');
    //     return;
    //   }

    //   // Tạo icom mới
    //   if (this.isUpload) {
    //     const reqIconData = {
    //       type: '2',
    //       reportId: this.report.reportId,
    //       description: data.name,
    //       fileName: this.file.name,
    //       fileContentType: this.file.type,
    //       path: '',
    //       show: '1',
    //     };
    //     const resultIcon = <ApiReturnModel>(
    //       await this.iconService.create(reqIconData).toPromise()
    //     );
    //     if (resultIcon.code == 0) {
    //       let iconDetail: IconModel = resultIcon.data;
    //       data.iconId = iconDetail.id;
    //       this.uploadFile(iconDetail.id);
    //     } else {
    //       this.toast.error(resultIcon.message);
    //     }
    //   }

    //   if (data.id.toString() === '') {
    //     // Tạo mới
    //     const reqObjectData = {
    //       reportId: this.report.id,
    //       type: data.type,
    //       name: data.name,
    //       description: data.description,
    //       show: '1',
    //       order: '1000',

    //       valueUnitId: data.valueUnitId,
    //       valueTarget: data.valueTarget,
    //       valueForecast: data.valueForecast,

    //       amountUnitId: data.amountUnitId,
    //       amountTarget: data.amountTarget,
    //       amountForecast: data.amountForecast,

    //       iconId: data.iconId,
    //       parentId: data.parentId,
    //     };

    //     this.planTargetService.create(reqObjectData).subscribe(
    //       (rs) => {
    //         let result = rs as ApiReturnModel;
    //         if (result.code == 0) {
    //           this.toast.success(this.translate.instant('create-success'));

    //           this.close();
    //         } else {
    //           this.toast.error(result.message);
    //         }
    //       },
    //       (error) => {
    //         this.toast.error(error.message);
    //       }
    //     );
    //   } else {
    //     // Cập nhật
    //     try {
    //       data.reportId = null;

    //       this.planTargetService.update(data).subscribe(
    //         (rs) => {
    //           let result = rs as ApiReturnModel;
    //           if (result.code == 0) {
    //             this.toast.success(this.translate.instant('update-success'));

    //             this.close();
    //           } else {
    //             this.toast.error(result.message);
    //           }
    //         },
    //         (error) => {
    //           this.toast.error(error.message);
    //         }
    //       );
    //     } catch (error) {
    //       this.toast.error(error.message);
    //     }
    //   }
    // } catch (error) {
    //   this.toast.error(error.message);
    // }
  }

  json2TreeNode(jsonNode: any): TreeNode {
    let newNode: TreeNode = {
      leaf: jsonNode.childCount == 0,
      data: {
        id: jsonNode.id,
        name: jsonNode.name,
        description: '',
        valueUnitId: jsonNode.valueUnitId,
        amountUnitId: jsonNode.amountUnitId,
      },
    };
    return newNode;
  }

  loadNodes() {
    try {
      this.planTargetService
        .search(
          this.sortOrder,
          this.sortBy,
          this.searchKey,
          this.report.reportId
        )
        .subscribe(
          (rs) => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              this.planTargets = result.data;

              // Loại bỏ chính Target khỏi danh sách Cha-Con
              if (!this.isCreatePage) {
                let exitsTarget = this.planTargets.find(
                  (x) => x.id == this.planTargetId
                );
                this.planTargets.splice(
                  this.planTargets.indexOf(exitsTarget),
                  1
                );
              }

              this.treeService = new TreeService();
              this.treeService.showOrphan = false;
              this.treeService.expandAll = false;
              this.planTargets.forEach((x) => {
                let treeNode = this.json2TreeNode(x);
                let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
                this.treeService.nodeArray.push(treeNodeItem);
              });
              this.treeService.buildTree();

              this.treeNodes = this.treeService.treeNodes;
            } else {
              this.toast.error(result.message);
            }
          },
          (error) => {
            this.toast.error(error.message);
          }
        );
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  // Dropdown ParentText
  onNodeSelect(event) {
    this.actionFormGroup.patchValue({
      parentId: event.node.data.id,
      parentText: event.node.data.name,
    });

    if (event.node.data.valueUnitId) {
      this.actionFormGroup.patchValue({
        valueUnitId: event.node.data.valueUnitId,
      });

      this.onValueUnitChange(event.node.data.valueUnitId);
    }

    if (event.node.data.amountUnitId) {
      this.actionFormGroup.patchValue({
        amountUnitId: event.node.data.amountUnitId,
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
      parentId: '',
      parentText: '',
    });
    this.hideTree = true;
    this.selectedNode = null;
  }

  // Unit SelectBox
  onValueUnitChange(unitId: string) {
    this.valueUnitName = this.units.find((x) => x.id == unitId).name;
  }

  onAmountUnitChange(unitId: string) {
    this.amountUnitName = this.units.find((x) => x.id == unitId).name;
  }

  // Icon
  onIconSelect(id: string) {
    this.actionFormGroup.patchValue({
      iconId: id,
      iconImage: this.icons.find((x) => x.id == id).description,
    });

    this.hideIcon = true;
  }

  deleteIconSelect() {
    this.actionFormGroup.patchValue({
      iconId: '',
      iconImage: '',
    });
    this.hideIcon = true;
  }

  onFileClick($event) {
    $event.target.value = '';
  }

  onFileSelected($event) {
    this.file = $event.target.files[0] as File;
    this.isUpload = true;
  }

  onFileDelete() {
    this.file = null;
    this.isUpload = false;
  }

  uploadFile(iconId: string) {
    if (this.isUpload && iconId) {
      let token = CacheAll.getCookie(CacheConst.USER_TOKEN);
      let mainApiUrl = environment.MAIN_API_URL;

      const headers = new HttpHeaders({
        Authorization: 'Bearer ' + token,
      });
      const formData = new FormData();
      formData.append('file', this.file);

      const url = mainApiUrl
        .concat(Constant.INDICATOR_ICON_UPLOAD)
        .replace('{id}', iconId);
      this.http.post(url, formData, { headers: headers }).subscribe(
        (rs) => {
          this.toast.success(
            this.translate.instant('indicator-icon-upload-success')
          );
        },
        (error) => {
          this.toast.error(
            this.translate.instant('indicator-icon-upload-fail')
          );
        }
      );
    }
  }
}

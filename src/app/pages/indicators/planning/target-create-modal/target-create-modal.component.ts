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
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';
import { environment } from '@env/environment';
import { Constant } from '@app/core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';
import { PlanTargetService } from '../../shared/services/plan-target.service';
import { UnitModel } from '../../../category/shared/models/unit.model';
import { UnitService } from '../../../category/shared/services/unit.service';
import { IconModel } from '../../shared/models/icon.model';
import { IconService } from '../../shared/services/icon.service';
import { ReportModel } from '../../shared/models/report.model';

@Component({
  selector: 'app-target-create-modal',
  templateUrl: './target-create-modal.component.html',
  styleUrls: ['./target-create-modal.component.scss'],
})
export class TargetCreateModalComponent implements OnInit {
  apiUrl = environment.MAIN_API_URL;
  folder = Constant.INDICATOR_ICON_DOWNLOAD.replace('{id}', '');

  @ViewChild('targetCreateModal')
  private modalContent: TemplateRef<TargetCreateModalComponent>;
  private modalRef: NgbModalRef;
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  targetId: string;
  targetDetail: TargetModel;
  planId: string;
  report: ReportModel;

  treeNodes: TreeNode[] = [];
  treeService: TreeService;
  hideTree: boolean;
  selectedNode: TreeNode;
  targets: TargetModel[] = [];

  units: UnitModel[] = [];
  icons: IconModel[] = [];
  hideIcon: boolean;
  valueUnitName: string;
  amountUnitName: string;

  file: File;
  isUpload: boolean;

  constructor(
    public targetService: TargetService,
    private planTargetService: PlanTargetService,
    private unitService: UnitService,
    private iconService: IconService,

    private modalService: NgbModal,
    private http: HttpClient,
    public toast: ToastrService,
    public translate: TranslateService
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
      planId: new FormControl(''),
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

  get order() {
    return this.actionFormGroup.get('order');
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
            '',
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
        await this.targetService.getDetail(this.targetId).toPromise()
      );
      if (result.code == 0) {
        this.targetDetail = result.data;

        this.actionFormGroup.setValue({
          id: this.targetDetail.id,
          name: this.targetDetail.name,
          description: this.targetDetail.description
            ? this.targetDetail.description
            : '',
          order: this.targetDetail.order,

          valueUnitId: this.targetDetail.valueUnitId
            ? this.targetDetail.valueUnitId
            : '',
          valueTarget: this.targetDetail.valueTarget
            ? this.targetDetail.valueTarget
            : '',
          valueForecast: this.targetDetail.valueForecast
            ? this.targetDetail.valueForecast
            : '',

          amountUnitId: this.targetDetail.amountUnitId
            ? this.targetDetail.amountUnitId
            : null,
          amountTarget: this.targetDetail.amountTarget
            ? this.targetDetail.amountTarget
            : null,
          amountForecast: this.targetDetail.amountForecast
            ? this.targetDetail.amountForecast
            : null,

          iconId: this.targetDetail.iconId ? this.targetDetail.iconId : null,
          iconImage: this.targetDetail.icon
            ? this.targetDetail.icon.description
            : null,
          parentId: this.targetDetail.parentId
            ? this.targetDetail.parentId
            : null,
          parentText: this.targetDetail.parent
            ? this.targetDetail.parent.name
            : '',
          planId: this.targetDetail.planId,
        });

        this.valueUnitName = this.units.find(
          (x) => x.id == this.targetDetail.valueUnitId
        ).name;
        if (this.targetDetail.amountUnitId) {
          this.amountUnitName = this.units.find(
            (x) => x.id == this.targetDetail.amountUnitId
          ).name;
        }

        this.loadNodes();
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async submit() {
    const form = this.actionFormGroup.value;
    let data = form as TargetModel;

    data.name = data.name.trim().replace(/ +(?= )/g, '');
    data.parentId = data.parentId == '' ? null : data.parentId;
    data.iconId = data.iconId == '' ? null : data.iconId;
    data.icon = data.iconId ? { id: data.iconId } as any : undefined;
    data.valueUnitId = data.valueUnitId == '' ? null : data.valueUnitId;
    data.valueUnit = data.valueUnitId ? { id: data.valueUnitId } as any : undefined;
    data.amountUnitId = data.amountUnitId == '' ? null : data.amountUnitId;
    data.amountUnit = data.amountUnitId ? { id: data.amountUnitId } as any : undefined;
    data.planId = this.planId;
    data.plan = this.planId ? { id: this.planId } as any : undefined;
    data.type = '2';

    if (!data.name || data.name == '') {
      this.toast.error(
        'Tên chỉ tiêu công thương phải có độ dài từ 1 đến 1024!'
      );
      return;
    }

    if (!data.valueUnitId) {
      this.toast.error('Đơn vị tính là bắt buộc!');
      return;
    }

    // Tạo icom mới
    if (this.isUpload) {
      const reqIconData = {
        type: '2',
        reportId: this.report.reportId,
        report: this.report,
        description: data.name,
        fileName: this.file.name,
        fileContentType: this.file.type,
        path: '',
        show: '1',
      };
      const resultIcon = <ApiReturnModel>(
        await this.iconService.create(reqIconData).toPromise()
      );
      if (resultIcon.code == 0) {
        let iconDetail: IconModel = resultIcon.data;
        data.iconId = iconDetail.id;
        data.icon = iconDetail;
        this.uploadFile(iconDetail.id);
      } else {
        this.toast.error(resultIcon.message);
      }
    }

    if (data.id.toString() === '') {
      // Tạo mới
      try {
        // Tạo mới PlanTarget
        const reqPlanTargetData = {
          reportId: this.report.reportId,
          report: this.report,
          type: data.type,
          name: data.name,
          description: data.description ?? '',
          show: '1',
          order: this.order.value ?? new Date().getTime().toString(),

          valueUnitId: data.valueUnitId,
          valueUnit: data.valueUnitId ? { id: data.valueUnitId } : undefined,
          valueTarget: data.valueTarget,
          valueForecast: data.valueForecast,

          amountUnitId: data.amountUnitId,
          amountUnit: data.amountUnitId ? { id: data.amountUnitId } : undefined,
          amountTarget: data.amountTarget,
          amountForecast: data.amountForecast,

          iconId: data.iconId,
          icon: data.icon,
          parentId: data.parentId
            ? this.targets.find((x) => x.id == data.parentId).planTargetId
            : null,
        };

        const result = <ApiReturnModel>(
          await this.planTargetService.create(reqPlanTargetData).toPromise()
        );
        if (result.code == 0) {
          // Tạo mới Target
          let planTargetId = result.data.id;
          const reqObjectData = {
            planId: this.planId,
            plan: this.planId ? { id: this.planId } : undefined,
            planTargetId: planTargetId,
            planTarget: result.data,
            type: data.type,
            name: data.name,
            description: data.description ?? '',
            show: '1',
            order: this.order.value ?? new Date().getTime().toString(),

            valueUnitId: data.valueUnitId,
            valueUnit: data.valueUnitId ? { id: data.valueUnitId } : undefined,
            valueTarget: data.valueTarget,
            valueForecast: data.valueForecast,

            amountUnitId: data.amountUnitId,
            amountUnit: data.amountUnitId ? { id: data.amountUnitId } : undefined,
            amountTarget: data.amountTarget,
            amountForecast: data.amountForecast,

            iconId: data.iconId,
            icon: data.icon,
            parentId: data.parentId,
          };

          this.targetService.create(reqObjectData).subscribe(
            (rs) => {
              let result = rs as ApiReturnModel;
              if (result.code == 0) {
                this.toast.success(this.translate.instant('create-success'));

                this.close();
              } else {
                this.toast.error(result.message);
              }
            },
            (error) => {
              this.toast.error(error.message);
            }
          );
        } else {
          this.toast.error(result.message);
        }
      } catch (error) {
        this.toast.error(error.message);
      }
    } else {
      // Cập nhật
      data.planTargetId = null;
      this.targetService.update(data).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant('update-success'));

            this.close();
          } else {
            this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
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
        amountUnitId: jsonNode.amountUnitId,
      },
    };
    return newNode;
  }

  loadNodes() {
    this.planTargetService
      .search('', '', '', this.report?.reportId ?? '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.targets = result.data;

            // Loại bỏ chính Target khỏi danh sách Cha-Con
            if (!this.isCreatePage) {
              let exitsTarget = this.targets.find(
                (x) => x.id == this.targetDetail?.id
              );
              this.targets.splice(this.targets.indexOf(exitsTarget), 1);
            }

            this.treeService = new TreeService();
            this.treeService.showOrphan = false;
            this.treeService.expandAll = false;
            this.targets.forEach((x) => {
              let treeNode = this.json2TreeNode(x);
              let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
              this.treeService.nodeArray.push(treeNodeItem);
            });
            this.treeService.buildTree();

            this.treeNodes = this.treeService.treeNodes;
            this.selectedNode = this.treeNodes.find(node => node.data.id === this.parentId.value);
            this.parentText.setValue(this.selectedNode?.data?.name);
          } else {
            this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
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

  handleToggleTargetSelectBox($event: Event) {
    $event.stopPropagation();
    this.hideTree = !this.hideTree;
    this.hideIcon = true;
  }

  handleToggleIconSelectBox($event: Event) {
    $event.stopPropagation();
    this.hideIcon = !this.hideIcon;
    this.hideTree = true;
  }

  handleToggleNode($event: any) {
    $event.originalEvent.stopPropagation();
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
    const file = $event.target.files[0] as File;
    if (!file.type.startsWith('image/')) {
      this.toast.error('Vui lòng chọn file hình ảnh');
      return;
    }

    if (file.size > 10_000_000) {
      this.toast.error('Vui lòng chọn file hình ảnh dung lượng nhỏ hơn 10MB');
      return;
    }

    const img = new Image();
    img.src = window.URL.createObjectURL(file);
    img.onerror = (error) => {
      this.toast.error('Vui lòng chọn file hình ảnh');
    };
    img.onload = () => {
      // var width = img.naturalWidth,
      //   height = img.naturalHeight;
      // window.URL.revokeObjectURL(img.src);
      this.file = file;
      this.isUpload = true;
    };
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

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { IndustrialClustersDetailService } from '../../../shared/services/industrial-clusters-detail.service';
import { IndustrialClustersModel } from '../../../shared/models/industrial-clusters.model';

@Component({
  selector: 'industrial-cluster-detail-create',
  templateUrl: './industrial-cluster-detail-create.component.html',
  styleUrls: ['./industrial-cluster-detail-create.component.scss']
})
export class IndustrialClusterDetailCreateComponent implements OnInit {
  /********************************
  **Component chỉnh sửa phân bổ quy hoạch cụm công nghiêp**
  ********************************/
  @ViewChild(ConfirmModalComponent) deleteModal;
  @Input() indCltDetId: string;
  @Output() onClose = new EventEmitter<object>();

  //#region variable constant
  title: string;
  subTitle: string;
  modalType: string;

  isHidden: boolean = true;
  listDetail: IndustrialClustersModel

  indCluster: string = ""
  isShowCreate: boolean = false;
  isShowAllotmentDetail: boolean = false;

  changeCluster: boolean = false;
  actionFormGroup: FormGroup;
  //#endregion

  constructor(public toast: ToastrService,
    public translate: TranslateService,
    public industrialClustersDetailService: IndustrialClustersDetailService) {
  }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      code: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required]),
      districtCode: new FormControl(''),
      wardCode: new FormControl('',),
      address: new FormControl(''),
      area: new FormControl('', [Validator.FloatValidator]),
      totalInvestment: new FormControl('', [Validator.FloatValidator]),
      siteCpstCost: new FormControl('', [Validator.FloatValidator]),
      infIvmCost: new FormControl('', [Validator.FloatValidator]),
      managementModel: new FormControl(''),
      curLandUseStt: new FormControl(''),
      investmentFunds: new FormControl('', [Validator.FloatValidator]),
      economicSectors: new FormControl(''),
      note: new FormControl(''),
      createdAt: new FormControl(''),
      updatedAt: new FormControl(''),
      industrialClustersCode: new FormControl('')
    });

  }

  //#region load data & crud data
  loadData(id) {
    try {
      // viết service lấy danh sách phân bổ rồi bỏ vào đây
      this.industrialClustersDetailService.getDetail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDetail = result.data
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  delete() {
    this.title = "zoning-management-ind-cluster-confirmdelete_title";
    this.subTitle = "zoning-management-ind-cluster-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.indCluster);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.industrialClustersDetailService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-ind-cluster-delete-success'));
          this.back()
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
    this.close()
  }

  edit() {
    this.industrialClustersDetailService.planningId = this.indCluster;
    // chuyển đến form chỉnh sửa thông tin chi tiết phân bổ quy hoạch
    // this.openCreateComponent();
  }
  //#endregion

  //#region validate form group
  get id() {
    return this.actionFormGroup.get('id');
  }

  get code() {
    return this.actionFormGroup.get('code');
  }

  get name() {
    return this.actionFormGroup.get('name')
  }

  get districtCode() {
    return this.actionFormGroup.get('districtCode')
  }

  get wardCode() {
    return this.actionFormGroup.get('wardCode')
  }

  get address() {
    return this.actionFormGroup.get('address')
  }

  get area() {
    return this.actionFormGroup.get('area')
  }

  get totalInvestment() {
    return this.actionFormGroup.get('totalInvestment')
  }

  get siteCpstCost() {
    return this.actionFormGroup.get('siteCpstCost')
  }

  get infIvmCost() {
    return this.actionFormGroup.get('infIvmCost')
  }

  get managementModel() {
    return this.actionFormGroup.get('managementModel')
  }

  get curLandUseStt() {
    return this.actionFormGroup.get('curLandUseStt')
  }

  get numOfUpgIndClt() {
    return this.actionFormGroup.get('numOfUpgIndClt')
  }

  get investmentFunds() {
    return this.actionFormGroup.get('investmentFunds')
  }

  get economicSectors() {
    return this.actionFormGroup.get('economicSectors')
  }

  get createdAt() {
    return this.actionFormGroup.get('createdAt')
  }

  get updatedAt() {
    return this.actionFormGroup.get('updatedAt')
  }

  get industrialClustersCode() {
    return this.actionFormGroup.get('industrialClustersCode')
  }

  get actionFormGroupControl() {
    return this.actionFormGroup.controls;
  }
  //#endregion

  //#region event emitter
  open() {
    this.isHidden = false;
    this.indCluster = this.industrialClustersDetailService.planningId
    this.industrialClustersDetailService.planningId = ""
    this.loadData(this.indCluster);
    console.log('IndustrialClusterDeitalCreate opened');
    console.log({ indCltDetId: this.indCltDetId });
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }
  //#endregion


}

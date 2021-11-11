import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MechMetalDetailModel, ObjTypeModel } from '../../../shared/models/mech-metal.model';
import { MechMetalDetailService } from '../../../shared/services/mech-metal-detail.service';
import { AuthService } from '@core/services/auth/auth.service';
import { DistrictWardModel } from '@app/pages/zoning-management/shared/models/district-ward.model';
// import { MapService } from '@app/pages/zoning-management/shared/services/map.service';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'mech-metal-detail-create',
  templateUrl: './mech-metal-detail-create.component.html',
  styleUrls: ['./mech-metal-detail-create.component.scss']
})
export class MechMetalDetailCreateComponent implements OnInit {
  /********************************************
    **Component chỉnh sửa phân bổ quy hoạch******
    *********************************************/
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  @ViewChild(ConfirmModalComponent) deleteModal;
  @Input() marketId: string;
  @Input() marketCode: string;
  @Input() typeMarket: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  //#region variable constant
  title: string;
  subTitle: string;
  modalType: string;

  isHidden: boolean = true;
  listDetail: MechMetalDetailModel;

  indCluster: string = "";
  isShowCreate: boolean = false;
  isShowAllotmentDetail: boolean = false;

  actionFormGroup: FormGroup;
  listDistrictCodes: DistrictModel[] = [];
  listWardCodes: WardModel[] = [];
  listClusters: MechMetalDetailModel[] = [];
  listTypes: ObjTypeModel[] = [];
  isCreatePage: boolean = true;
  districtWardModel: any;
  // PrimeNG TreeTable trong combobox
  hideTree: boolean;
  loading: boolean;
  listTypeOfMechanical: any;
  listTypeOfMetallurgical: any;
  //#endregion
  constructor(public toast: ToastrService,
    public translate: TranslateService,
    public service: MechMetalDetailService,
    private authService: AuthService) {
  }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      code: new FormControl('', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]),
      name: new FormControl('', [Validators.required]),
      districtCode: new FormControl(''),
      wardCode: new FormControl(''),
      address: new FormControl(''),
      typeOfMechanical: new FormControl(''),
      typeOfMetallurgical: new FormControl(''),
      quantity: new FormControl(''),
      createdAt: new FormControl(''),
      updatedAt: new FormControl(''),
      mechanicalAndMetallurgicalCode: new FormControl(),
    });

  }

  //#region load data & crud data
  loadData(id) {
    try {
      this.service.getDetail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDetail = result.data;

          if (this.listDetail['district'] != null) {
            this.getWard(this.listDetail['district']['code']);
          }
          this.actionFormGroup.setValue({
            id: this.listDetail.id,
            code: this.listDetail.code,
            name: this.listDetail.name,
            districtCode: this.listDetail['district'] != null ? this.listDetail['district']['code'] : '',
            wardCode: this.listDetail['ward'] != null ? this.listDetail['ward']['code'] : '',
            address: this.listDetail.address == null ? '' : this.listDetail.address,
            typeOfMechanical: this.listDetail.typeOfMechanical == null ? '' : this.listDetail.typeOfMechanical.code,
            typeOfMetallurgical: this.listDetail.typeOfMetallurgical == null ? '' : this.listDetail.typeOfMetallurgical.code,
            quantity: this.listDetail.quantity == null ? '' : this.listDetail.quantity,
            createdAt: this.listDetail.createdAt == null ? '' : this.listDetail.createdAt,
            updatedAt: this.listDetail.updatedAt == null ? '' : this.listDetail.updatedAt,
            mechanicalAndMetallurgicalCode: this.marketCode,
          });
          if (result.data.shape && result.data.shape.type == "Point") {
            this.districtWardModel = new DistrictWardModel();
            this.districtWardModel.district = result.data.district;
            this.districtWardModel.ward = result.data.ward;
            this.districtWardModel.shape = result.data.shape;
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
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
    let data = form as MechMetalDetailModel;
    if (data) this.trimAndRemoveDoubleSpace(data);
    let districtValue = {
      'code': data.districtCode
    }

    let wardValue = {
      'code': data.wardCode
    }

    let shape: any;
    // if (this.mapService.districtWard && this.mapService.districtWard !== null && this.mapService.districtWard.shape) {
    //   shape = this.mapService.districtWard.shape;
    // } else shape = null;
    if (this.service.districtWardCoord && this.service.districtWardCoord !== null) {
      shape = {
        coordinates: [this.service.districtWardCoord[0], this.service.districtWardCoord[1]],
        type: "Point"
      }
    } else shape = null;


    let typeOfMechanicalValue = {
      code: data.typeOfMechanical
    }
    let typeOfMetallurgicalValue = {
      code: data.typeOfMetallurgical
    }

    const reqObjectData = {
      id: data.id ? data.id : null,
      code: data.code ? data.code : null,
      name: data.name ? data.name : null,
      district: data.districtCode ? districtValue : null,
      ward: data.wardCode ? wardValue : null,
      address: data.address ? data.address : null,
      quantity: data.quantity ? data.quantity.toString() : null,
      typeOfMechanical: data.typeOfMechanical ? typeOfMechanicalValue : null,
      typeOfMetallurgical: data.typeOfMetallurgical ? typeOfMetallurgicalValue : null,
      shape: shape,
      mechanicalAndMetallurgicalCode: data.mechanicalAndMetallurgicalCode ? data.mechanicalAndMetallurgicalCode : null,
      planningStatus: {
        code: "DANGQUYHOACH"
      }
    }
    if (data.id.toString() === '' || data.id == null) {
      // Tạo mới
      try {
        this.service.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));
            this.close();
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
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
        this.service.update(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("update-success"));
            this.close();
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }

  back() {
    this.close();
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
    return this.actionFormGroup.get('name');
  }

  get districtCode() {
    return this.actionFormGroup.get('districtCode');
  }

  get wardCode() {
    return this.actionFormGroup.get('wardCode');
  }

  get address() {
    return this.actionFormGroup.get('address');
  }

  get quantity() {
    return this.actionFormGroup.get('quantity');
  }

  get typeOfMechanical() {
    return this.actionFormGroup.get('typeOfMechanical');
  }

  get typeOfMetallurgical() {
    return this.actionFormGroup.get('typeOfMetallurgical');
  }

  get createdAt() {
    return this.actionFormGroup.get('createdAt');
  }

  get updatedAt() {
    return this.actionFormGroup.get('updatedAt');
  }

  get mechanicalAndMetallurgicalCode() {
    return this.actionFormGroup.get('mechanicalAndMetallurgicalCode');
  }

  get actionFormGroupControl() {
    return this.actionFormGroup.controls;
  }
  //#endregion

  //#region event emitter
  open() {
    this.service.detailId = this.marketId;
    this.isHidden = false;
    // Quận/huyện
    this.getDistrict();
    this.getMarketDetailType();
    this.getObjTypeByObjClass("MarketTypeDetail", this.typeMarket);
  }

  close() {
    this.isHidden = true;
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      id: '',
      code: '',
      name: '',
      districtCode: '',
      wardCode: '',
      address: '',
      quantity: '',
      typeOfMechanical: '',
      typeOfMetallurgical: '',
      createdAt: '',
      updatedAt: '',
      mechanicalAndMetallurgicalCode: '',
    });
    this.service.districtWardCoord = null;
    this.listWardCodes = [];
    this.listDistrictCodes = [];
    this.listDetail = null;
    this.onClose.emit();
  }

  async unHide() {
    this.isHidden = false;
    await this.getDistrict();
    await this.getWard(this.service.districtCode);

    let result = this.service.detailFormGroup.value;
    this.actionFormGroup.setValue({
      id: result.id,
      code: result.code,
      name: result.name,
      districtCode: this.service.districtCode,
      wardCode: this.service.wardCode,
      address: result.address,
      quantity: result.quantity,
      typeOfMechanical: result.typeOfMechanical,
      typeOfMetallurgical: result.typeOfMetallurgical,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
      mechanicalAndMetallurgicalCode: result.mechanicalAndMetallurgicalCode
    });

    if (this.service.detailId != "") {
      this.isCreatePage = false;
      this.typeMarket = this.service.typeElectricityEnergy;
      this.marketCode = result.mechanicalAndMetallurgicalCode;
      this.marketId = result.id;
    }
    else {
      this.isCreatePage = true;
      this.typeMarket = this.service.typeElectricityEnergy;
      this.marketCode = result.mechanicalAndMetallurgicalCode;
    }
  }
  //#endregion

  // LẤY QUẬN/HUYỆN
  async getDistrict() {
    try {
      await this.service.getDistrict().toPromise().then(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDistrictCodes = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  // LẤY PHƯỜNG/XÃ
  async getWard(districtCode: any) {
    if (districtCode) {
      try {
        await this.service.getWard(districtCode).toPromise().then(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listWardCodes = result.data;
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }

  // LẤY LOAI PHÂN BỔ
  async getMarketDetailType() {
    try {
      await this.service.getObjType().toPromise().then(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listTypes = result.data;
          this.listTypeOfMechanical = this.listTypes.filter(t => t.objClass == 'TypeOfMechanical');
          this.listTypeOfMetallurgical = this.listTypes.filter(t => t.objClass == 'TypeOfMetallurgical');
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  openChoseLocation() {
    this.isHidden = true;
    this.service.detailFormGroup = this.actionFormGroup;
    this.service.typeElectricityEnergy = this.typeMarket;
    this.choseLocationIndCltDetCre.emit({});
  }

  getObjTypeByObjClass(type: string, typeDetail: string) {
    try {
      this.service.getElectricityEnergyDetailTypeByObjClass(type).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listTypes = result.data;
          this.listTypes = this.listTypes.filter(t => t.code == typeDetail);
          let type1 = Object.assign({}, ...this.listTypes).name;

          if (this.marketId == "" || this.marketId === undefined) {
            this.actionFormGroup.patchValue({
              mechanicalAndMetallurgicalCode: this.marketCode,
              marketDetailType: type1
            })
            this.isCreatePage = true
          }
          else {
            this.loadData(this.marketId);
            this.isCreatePage = false;
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  trimAndRemoveDoubleSpace(data: any) {
    for (const [key, value] of Object.entries(data)) {
      if (value instanceof Array || typeof value == "boolean" || typeof value == "number") {
        continue;
      } else {
        let va = Basic.trimAndRemoveDoubleSpace(value as string);
        data[key] = va;
      }
    }
  }

}

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjTypeModel } from '@app/pages/zoning-management/shared/models/market.model';
import { MarketDetailService } from '@app/pages/zoning-management/shared/services/market-detail.service';
import { AuthService } from '@core/services/auth/auth.service';
import { DistrictWardModel } from '@app/pages/zoning-management/shared/models/district-ward.model';
import { MapService } from '@app/pages/zoning-management/shared/services/map.service';
import { ControlBase, ControlDescriptor } from '@app/pages/zoning-management/shared/utils/control-base';
import * as moment from 'moment';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { PopupConfig } from '@app/pages/zoning-management/reused/popup-data/poup-data.config';
import { Basic } from '@app/core/lib/basic';
import { FieldsService } from '@core/services/fields/fields.service';

@Component({
  selector: 'layer-form-detail-create',
  templateUrl: './layer-form-detail-create.component.html',
  styleUrls: ['./layer-form-detail-create.component.scss']
})
export class LayerFormDetailCreateComponent implements OnInit {

  /**********************************************
      **Component chỉnh sửa phân bổ quy hoạch chợ**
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
  indCluster: string = "";
  isShowCreate: boolean = false;
  isShowAllotmentDetail: boolean = false;
  form: FormGroup;
  dataForm: any = [];
  controls: ControlBase<any>[];
  planningDetail: any;
  titleUpdate: string;
  titleCreate: string;
  titleDetele: string;
  subTitleDelete: string;
  isShowMarketDetail: boolean = false;
  stageCode: string;
  planningCode: string;
  planningType: string;
  planningId: string;
  service: any;
  layerFields: LayerFieldsModel[] = [];
  objType: any;
  layerCode: string;
  listLeft: any[] = [];
  listRight: any[] = [];
  isDisabledButton: boolean = false;
  _notShowingFields: string[] = PopupConfig.notShowingEditorFields;
  _disableFields: string[] = PopupConfig.disableFields;
  _showPlanning: any = PopupConfig.showPlanning;
  actionFormGroup: FormGroup;
  listDistrictCodes: DistrictModel[] = [];
  listWardCodes: WardModel[] = [];
  listTypes: ObjTypeModel[] = [];
  listMarketType: any;
  listMarketKind: any;
  isCreatePage: boolean = true;
  districtWardModel: any;
  formCall: string;

  // PrimeNG TreeTable trong combobox
  hideTree: boolean;
  loading: boolean;
  //#endregion
  constructor(public toast: ToastrService,
    public translate: TranslateService,
    public marketDetailService: MarketDetailService,
    private authService: AuthService,
    private mapService: MapService, private fieldsService: FieldsService) {
  }

  ngOnInit(): void {
    // this.actionFormGroup = new FormGroup({
    //   id: new FormControl(''),
    //   code: new FormControl('', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]),
    //   name: new FormControl('', [Validators.required]),
    //   districtCode: new FormControl(''),
    //   wardCode: new FormControl(''),
    //   address: new FormControl(''),
    //   area: new FormControl('', [Validator.FloatValidator]),
    //   kiot: new FormControl('', [Validator.IntegerValidator]),
    //   kind: new FormControl(''),
    //   type: new FormControl(''),
    //   managementRole: new FormControl(''),
    //   investor: new FormControl(''),
    //   certificate: new FormControl(''),
    //   purpose: new FormControl(''),
    //   note: new FormControl(''),
    //   createdAt: new FormControl(''),
    //   updatedAt: new FormControl(''),
    //   marketPlanningCode: new FormControl(),
    //   marketDetailType: new FormControl('')
    // });

  }

  async initFormGroup(data: any) {
    // init dyamic form
    this.dataForm = [];
    for (let i = 0; i < data.length; i++) {
      let controlType = '';
      let option: any = [];
      if (data[i].dataType === 'int' || data[i].dataType === 'double') controlType = 'number';
      else if (data[i].dataType === 'string') controlType = 'text';
      else if (data[i].dataType === 'DateTime') controlType = 'date';
      if (data[i].code === 'IsActive') controlType = 'checkbox';
      // if (data[i].componentUI === "Combobox(SingleChoice)") {
      //   await this.getOptions(data[i].apiURL ? data[i].apiURL: '', data[i]);
      // }
      const object = {
        type: data[i].dataType,
        isValidate: data[i].required,
        display: 'selected',
        selected: 'true',
        title: '',
        accept: data[i].allowShare,
        parameters: '',
        related: [],
        value: '',
        format: '',
        options: option,
        order: data[i].seqNum,
        disabled: false,
        controlType: controlType,
        allowShare: data[i].allowShare,
        allowStatistic: data[i].allowStatistic,
        code: data[i].code,
        codeOnDb: data[i].codeOnDb,
        componentUI: data[i].componentUI,
        dataType: data[i].dataType,
        id: data[i].id,
        name: data[i].name,
        nameEn: data[i].nameEn,
        objClassCode: data[i].objClassCode,
        required: data[i].required,
        seqNum: data[i].seqNum,
        apiURL: data[i].apiURL
      };

      // thêm sự kiện lấy dữ liệu của combobox
      this.dataForm.push(object);
    }
    this.getDataControl();
  }

  get formGroupControl() {
    return this.form.controls;
  }

  //#region load data & crud data
  loadData(id) {
    try {
      this.service.getDetail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.planningDetail = result.data;


          if (this.planningDetail['district'] != null) {
            this.getWard(this.planningDetail['district']['code'])
          }
          // this.actionFormGroup.setValue({
          //   id: this.planningDetail.id,
          //   code: this.planningDetail.code,
          //   name: this.planningDetail.name,
          //   districtCode: this.planningDetail['district'] != null ? this.planningDetail['district']['code'] : '',
          //   wardCode: this.planningDetail['ward'] != null ? this.planningDetail['ward']['code'] : '',
          //   address: this.planningDetail.address == null ? '' : this.planningDetail.address,
          //   area: this.planningDetail.area,
          //   kiot: this.planningDetail.kiot,
          //   kind: this.planningDetail.kind == null ? '' : this.planningDetail.kind.code,
          //   type: this.planningDetail.type == null ? '' : this.planningDetail.type.code,
          //   managementRole: this.planningDetail.managementRoles == null ? '' : this.planningDetail.managementRoles,
          //   investor: this.planningDetail.investor == null ? null : this.planningDetail.investor,
          //   certificate: this.planningDetail.certificateLand == null ? null : this.planningDetail.certificateLand,
          //   purpose: this.planningDetail.purposeLand == null ? null : this.planningDetail.purposeLand,
          //   note: this.planningDetail.note == null ? '' : this.planningDetail.note,
          //   createdAt: this.planningDetail.createdAt == null ? '' : this.planningDetail.createdAt,
          //   updatedAt: this.planningDetail.updatedAt == null ? '' : this.planningDetail.updatedAt,
          //   marketPlanningCode: this.marketCode,
          //   marketDetailType: this.planningDetail.typeDetail != null ? this.planningDetail.typeDetail.name : null
          // });
          // if (result.data.shape && result.data.shape.type == "Point") {
          //   this.districtWardModel = new DistrictWardModel();
          //   this.districtWardModel.district = result.data.district;
          //   this.districtWardModel.ward = result.data.ward;
          //   this.districtWardModel.shape = result.data.shape;
          // }

          this.controls.forEach(control => {
            for (const [key, value] of Object.entries(this.planningDetail)) {
              if (control.code.toLowerCase() === key.toLocaleLowerCase()) {
                // this.form.patchValue({
                //   [control.code]: value
                // });
                this.form.controls[control.code].setValue(value);
                if (control.controlType === "checkbox") this.form.controls[control.code].setValue(Number(value));
                if (control.componentUI === "Combobox(SingleChoice)") {
                  const va: any = value
                  this.form.controls[control.code].setValue(va.code ? va.code : va);
                }
              }
              if (control.code === "StageCode") {
                this.form.controls["StageCode"].setValue(this.planningDetail.stageCode);
              }
            }
          });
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
    // const form = this.actionFormGroup.value;
    // let data = form as MarketDetailModel;

    // let districtValue = {
    //   'code': data.districtCode
    // }

    // let wardValue = {
    //   'code': data.wardCode
    // }

    // let typeDetailValue = {
    //   'code': this.typeMarket
    // }

    // let shape: any;
    // if (this.mapService.districtWard && this.mapService.districtWard !== null && this.mapService.districtWard.shape) {
    //   shape = this.mapService.districtWard.shape;
    // } else shape = null;

    // let kindValue = {
    //   code: data.kind
    // }
    // let typeValue = {
    //   code: data.type
    // }
    // const reqObjectData = {
    //   id: data.id ? data.id : null,
    //   code: data.code ? data.code : null,
    //   name: data.name ? data.name : null,
    //   district: data.districtCode ? districtValue : null,
    //   ward: data.wardCode ? wardValue : null,
    //   address: data.address ? data.address : null,
    //   area: data.area ? data.area.toString() : null,
    //   kiot: data.kiot ? data.kiot.toString() : null,
    //   kind: data.kind ? kindValue : null,
    //   type: data.type ? typeValue : null,
    //   managementRoles: form.managementRole ? form.managementRole : null,
    //   investor: data.investor ? data.investor : null,
    //   certificateLand: form.certificate ? form.certificate : null,
    //   purposeLand: form.purpose ? form.purpose : null,
    //   note: data.note ? data.note : null,
    //   typeDetail: form.marketDetailType ? typeDetailValue : null,
    //   shape: shape,
    //   marketsCode: form.marketPlanningCode ? form.marketPlanningCode : null,
    //   planningStatus: {
    //     code: "DANGQUYHOACH"
    //   }
    // }
    const reqObjectData: any = {};
    for (const key in this.form.value) {
      if (key === 'IsActive') {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = this.form.value[key] ? "1" : "0";
      } else if (key === 'Id') {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = this.planningId;
      } else if (this.form.value[key].code) {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = this.form.value[key] ? this.form.value[key] : null;
      }
       else {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = this.form.value[key] ? Basic.lowercaseFirstLetter(this.form.value[key]) : null;
      }
    }
    console.log({ reqObjectData: reqObjectData });
    // if (this.isCreatePage) {
    //   // Tạo mới
    //   try {
    //     this.service.create(reqObjectData).subscribe(rs => {
    //       let result = rs as ApiReturnModel;
    //       if (result.code == 0) {
    //         this.toast.success(this.translate.instant("create-success"));
    //         this.close();
    //       } else {
    //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //       }
    //     }, error => {
    //       this.toast.error(error.statusText);
    //     })
    //   } catch (error) {
    //     this.toast.error(error.statusText);
    //   }
    // } else {
    //   // Cập nhật
    //   try {
    //     this.service.update(reqObjectData).subscribe(rs => {
    //       let result = rs as ApiReturnModel;
    //       if (result.code == 0) {
    //         this.toast.success(this.translate.instant("update-success"));

    //         this.close();
    //       } else {
    //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //       }
    //     }, error => {
    //       this.toast.error(error.statusText);
    //     })
    //   } catch (error) {
    //     this.toast.error(error.statusText);
    //   }
    // }
  }

  back() {
    this.close();
  }

  //#endregion

  //#region event emitter
  open(data: any) {
    //this.marketDetailService.detailId = this.marketId
    this.isHidden = false;
    this.layerFields = data.layerFields;
    this.layerCode = data.layerCode;
    this.service = data.service;
    this.objType = data.objType;
    this.planningId = data.planningId;
    this.planningCode = data.planningCode;
    this.stageCode = data.stageCode;
    this.titleUpdate = data.titleUpdate;
    this.titleCreate = data.titleCreate;
    this.titleDetele = data.titleDelete;
    this.subTitleDelete = data.subTitleDelete;
    this.formCall = data.formCall;
    this.initFormGroup(this.layerFields);
    console.log({ data: data });
    // Quận/huyện
    this.getDistrict()
    // Loại chợ
    this.getMarketDetailType();
    this.loadData(this.planningId);
    this.getObjTypeByObjClass("MarketTypeDetail", 'CHO_MOI')
  }

  close() {
    this.isHidden = true;
    this.form.reset()
    // this.marketDetailService.districtWardCoord = null;
    this.listWardCodes = [];
    this.listDistrictCodes = []
    this.planningDetail = null;
    this.onClose.emit();
  }

  async unHide() {
    this.isHidden = false;
    await this.getMarketDetailType();
    await this.getDistrict();
    await this.getWard(this.marketDetailService.districtCode);

    let result = this.marketDetailService.detailFormGroup.value
    // this.actionFormGroup.setValue({
    //   id: result.id,
    //   code: result.code,
    //   name: result.name,
    //   districtCode: this.marketDetailService.districtCode,
    //   wardCode: this.marketDetailService.wardCode,
    //   address: result.address,
    //   area: result.area,
    //   kiot: result.kiot,
    //   kind: result.kind,
    //   type: result.type,
    //   managementRole: result.managementRole,
    //   investor: result.investor,
    //   certificate: result.certificate,
    //   purpose: result.purpose,
    //   note: result.note,
    //   createdAt: result.createdAt,
    //   updatedAt: result.updatedAt,
    //   marketPlanningCode: result.marketPlanningCode,
    //   marketDetailType: result.marketDetailType,
    // });

    if (this.marketDetailService.detailId != "") {

      this.isCreatePage = false;
      this.typeMarket = this.marketDetailService.typeMarket;
      this.marketCode = result.marketPlanningCode;
      this.marketId = result.id;
    }
    else {
      this.isCreatePage = true
      this.typeMarket = this.marketDetailService.typeMarket;
      this.marketCode = result.marketPlanningCode;
    }
  }
  //#endregion

  // LẤY QUẬN/HUYỆN
  async getDistrict() {
    try {
      await this.marketDetailService.getDistrict().toPromise().then(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDistrictCodes = result.data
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
  async getWard(districtCode: any, wardCode?: any) {
    if (districtCode) {
      try {
        await this.marketDetailService.getWard(districtCode).toPromise().then(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listWardCodes = result.data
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
      await this.marketDetailService.getMarketDetailType().toPromise().then(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listTypes = result.data
          this.listMarketType = this.listTypes.filter(t => t.objClass == 'MarketType')
          this.listMarketKind = this.listTypes.filter(t => t.objClass == 'KindMarket')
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
    this.marketDetailService.detailFormGroup = this.actionFormGroup;
    this.marketDetailService.typeMarket = this.typeMarket;

    this.choseLocationIndCltDetCre.emit({});
  }

  getObjTypeByObjClass(type: string, typeDetail: string) {
    try {
      this.marketDetailService.getMarketDetailTypeByObjClass(type).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listTypes = result.data
          this.listTypes = this.listTypes.filter(t => t.code == typeDetail)
          let type1 = Object.assign({}, ...this.listTypes).name


          if (this.marketId == "" || this.marketId === undefined) {
            // this.actionFormGroup.patchValue({
            //   marketPlanningCode: this.marketCode,
            //   marketDetailType: type1
            // });
            this.isCreatePage = true;
          }
          else {
            this.loadData(this.marketId);
            this.isCreatePage = false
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

  //#region dynamic form
  toFormGroup(formGroup: FormGroup, controls: ControlBase<any>[]) {
    let defautlActive = false;
    if (this.isCreatePage) defautlActive = true;
    else defautlActive = false;
    // this.actionFormGroup = new FormGroup({
    //   id: new FormControl(''),
    //   code: new FormControl('', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]),
    //   stageCode: new FormControl('', [Validators.required]),
    //   isActive: new FormControl(defautlActive),
    // });
    formGroup = formGroup || new FormGroup({});
    controls.forEach(control => {
      let formControl: any;
      if (control.key === 'Code')
        formControl = new FormControl(control.value || '', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]);
      else if (control.key === 'IsActive')
        formControl = new FormControl(defautlActive);
      else if (control.dataType === 'int')
        formControl = new FormControl(control.value || 0, Validator.IntegerValidator);
      else if (control.dataType === 'double')
        formControl = new FormControl(control.value || 0, Validator.FloatValidator);
      else
        formControl = new FormControl(control.value || '');
      formGroup.addControl(control.key, formControl);
    });
    return formGroup;
  }

  getControls(descriptors: ControlDescriptor[]) {
    const controls = descriptors.map((descriptor, index) => {
      const options = {
        ...descriptor,
        controlType: descriptor.controlType,
        key: descriptor.code,
        label: descriptor.name,
        value: descriptor.value,
        isValidate: descriptor.isValidate,
        format: descriptor.format,
        changed: descriptor.changed,
        options: descriptor.options,
        related: descriptor.related,
        parameters: descriptor.parameters,
        order: descriptor.order,
        accept: descriptor.accept,
        disabled: descriptor.disabled,
        allowShare: descriptor.allowShare,
        allowStatistic: descriptor.allowStatistic,
        code: descriptor.code,
        codeOnDb: descriptor.codeOnDb,
        componentUI: descriptor.componentUI,
        dataType: descriptor.dataType,
        id: descriptor.id,
        name: descriptor.name,
        nameEn: descriptor.nameEn,
        objClassCode: descriptor.objClassCode,
        required: descriptor.required,
        seqNum: descriptor.seqNum
      };
      if (descriptor.type === 'datetime') {
        options.value = moment().format('YYYY-MM-DD');
      }
      return new ControlBase(options);
    });

    return controls.filter(x => !!x).sort((a, b) => a.order - b.order);
  }

  // lấy giá trị đổ vào trong control
  async getDataControl() {
    // this.dataForm.forEach(async control => {
    //   await this.getOptions(control.apiURL ? control.apiURL: '', control);
    // });
    this.controls = this.getControls(this.dataForm);
    
    this.form = this.toFormGroup(this.form, this.controls);
    this.separateField();
    console.log({ controls: this.controls, form: this.form });

    // setTimeout(() => {
    //   this.selectMacDinh();
    // }, 100);
  }

  separateField() {
    this.listLeft = [];
    this.listRight = [];
    let numSeparate = (this.controls.length - this.controls.length % 2) / 2;
    // remove field not show
    for (let i = 0; i < this.controls.length; i++) {
      if (!this.checkNotShowingField(this.controls[i].code)) {
        this.controls.splice(i, 1);
        i--;
      }
    }
    // disable & add parameters planning
    for (let i = 0; i < this.controls.length; i++) {
      if (this.disableField(this.controls[i].code)) {
        let control = this.form.get(this.controls[i].code);
        control.disable();
      }
      let objCheck = this.showDetailPlan(this.controls[i].code)
      if (objCheck.check) {
        this.controls[i].parameters = objCheck.value;
      }
      // if (this.controls[i].code === "Stage") {
      //   this.controls[i].options = this.liststageCodes;
      // }
    }

    for (let i = 0; i < numSeparate; i++) {
      this.listLeft.push(this.controls[i]);
    }
    for (let i = numSeparate; i < this.controls.length; i++) {
      this.listRight.push(this.controls[i]);
    }

    // console.log({ listLeft: this.listLeft, listRight: this.listRight });
  }

  checkNotShowingField(field: string) {
    if (this._notShowingFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  disableField(field: string) {
    if (this._disableFields.includes(field)) return true;
    else return false;
  }

  showPlanning() {

  }

  showDetailPlan(field) {
    let res = false;
    let obj = { check: false, value: '' }
    for (let check of this._showPlanning) {
      if (check.field.toLowerCase() == field.toLowerCase()) {
        //res = true;
        obj.check = true;
        obj.value = check.value;
        break;
      }
    }
    return obj;
  }

  onChange($event, key, control) {
    this.controls.forEach(element => {
      if (element.key === key) { 
        this.form.controls[control.code].setValue($event);
      }
    });
  }

  // async getOptions(apiUrl: string, control: any) {
  //   let url = apiUrl;
  //   let res = [];
  //   //console.log(control);
  //   try {
  //     if (apiUrl == "{MainApiURL}/ObjType/byObjClass/PlanningStatus?sortBy=code&sortOrder=asc&searchKey=" && this.planningType) {
  //       url = url + this.planningType;
  //     }
  //     await this.fieldsService.getSelectboxForPopupEditor(url).subscribe(async rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //          res = result.data;
  //          console.log({datares: res});
  //         // for (let i = 0; i < this.dataForm.lenght; i++) {

  //         // }
  //       } else {
  //         console.error(result.message);
  //       }
  //     }, error => {
  //       console.error(error.statusText);
  //     })
  //   } catch (error) {
  //     console.error(error.statusText);
  //   }
  //   return res;
  // }
  //#endregion dynamic form

}

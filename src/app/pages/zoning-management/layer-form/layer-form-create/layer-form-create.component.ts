import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { LayerFormDetailComponent } from '../layer-form-detail/layer-form-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { AuthService } from '@core/services/auth/auth.service';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ControlBase, ControlDescriptor } from '@app/pages/zoning-management/shared/utils/control-base';
import * as moment from 'moment';
import { PopupConfig } from '@app/pages/zoning-management/reused/popup-data/poup-data.config';
import { Basic } from '@app/core/lib/basic';
import { LayerFormService } from '@app/pages/zoning-management/shared/services/layer-form.service';

@Component({
  selector: 'layer-form-create',
  templateUrl: './layer-form-create.component.html',
  styleUrls: ['./layer-form-create.component.scss']
})
export class LayerFormCreateComponent implements OnInit {

  /********************************
    **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
    ********************************/
  @ViewChild(LayerFormDetailComponent) _marketDetailComponent;
  @ViewChild(FileUploadComponent) uploadFileModal;
  @ViewChild(TargetPlanningComponent) _targetPlanningComponent;
  @ViewChild(DiaryPlanningComponent) _diaryPlanningComponent;

  @Input() modeView: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltCre = new EventEmitter<object>();
  @Output() onAction = new EventEmitter<object>();

  //#region variable constant
  activeUrl: string = "";
  isCreatePage: boolean;
  // actionFormGroup: FormGroup;
  form: FormGroup;
  dataForm: any = [];
  controls: ControlBase<any>[];
  planningDetail: any;
  titleUpdate: string;
  titleCreate: string;
  titleDetele: string;
  subTitleDelete: string;
  isHidden: boolean = true;
  isShowMarketDetail: boolean = false;
  stageCode: string;
  planningCode: string;
  planningType: string;
  planningId: string;
  service: any;
  layerFields: LayerFieldsModel[] = [];
  objType: any;
  layerCode: string;
  submitted: boolean = false;
  liststageCodes: StageModel[] = []
  isDisabledButton: boolean = false;
  _notShowingFields: string[] = PopupConfig.notShowingEditorFields;
  _disableFields: string[] = PopupConfig.disableFields;
  _showPlanning: any = PopupConfig.showPlanning;
  listLeft: any[] = [];
  listRight: any[] = [];
  formCall: string;

  //#endregion

  // Target && Diary
  numberOfTarget: string;
  diary: string;

  constructor(public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
    private authService: AuthService, public toast: ToastrService, public activatedRoute: ActivatedRoute, public translate: TranslateService,
    private stageService: StageService, private layerFormService: LayerFormService) {
  }

  ngOnInit(): void {
    // this.initFormGroup();
    this.layerFormService.childEventListner().subscribe(data => {
      this.isHidden = true;
    });
  }

  ngAfterViewInit() {
    this._targetPlanningComponent.passEntry.subscribe(() => {
      this.loadTarget();
    })

    this._diaryPlanningComponent.passEntry.subscribe(() => {
      this.loadDiary();
    })
  }

  get formGroupControl() {
    return this.form.controls;
  }


  //#region load data & crud data
  loadData() {
    try {
      this.service.getDetail(this.planningId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.planningDetail = result.data;
          // console.log({planningDetail: this.planningDetail});
          // this.actionFormGroup.setValue({
          //   id: this.marketDetail.id,
          //   code: this.marketDetail.code,
          //   stageCode: this.marketDetail.stageCode,
          //   attachedFile: this.marketDetail.attachedFile == null ? '' : this.marketDetail.attachedFile,
          //   numOfEtlMark: this.marketDetail.numOfEtlMark,
          //   numOfDslMark: this.marketDetail.numOfDslMark,
          //   numOfUpgMark: this.marketDetail.numOfUpgMark,
          //   numOfMarkCanPln: this.marketDetail.numOfMarkCanPln,
          //   requiredArea: this.marketDetail.requiredArea,
          //   costPlanning: this.marketDetail.costPlanning,
          //   totalMarkPln: this.marketDetail.totalMarkPln,
          //   isActive: this.marketDetail.isActive == '1' ? true : false,
          // });
          this.controls.forEach(control => {
            for (const [key, value] of Object.entries(this.planningDetail)) {
              if (control.code.toLowerCase() === key.toLocaleLowerCase()) {
                // this.form.patchValue({
                //   [control.code]: value
                // });
                this.form.controls[control.code].setValue(value);
                if (control.controlType === "checkbox") this.form.controls[control.code].setValue(Number(value));
              }
              if (control.code === "StageCode") {
                this.form.controls["StageCode"].setValue(this.planningDetail.stageCode);
              }
            }
          });
          // this.form.controls.StageCode.setValue('20112020'); //patchValue
          // console.log({form: this.form, controls: this.controls});

          this.loadTarget();
          this.loadDiary();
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

  initFormGroup(data: any) {
    // init dyamic form
    this.dataForm = [];
    for (let i = 0; i < data.length; i++) {
      let controlType = '';
      if (data[i].dataType === 'int' || data[i].dataType === 'double') controlType = 'number';
      else if (data[i].dataType === 'string') controlType = 'text';
      else if (data[i].dataType === 'DateTime') controlType = 'date';
      if (data[i].code === 'IsActive') controlType = 'checkbox';
      const object = {
        type: data[i].dataType,
        isValidate: data[i].required,
        display: 'selected',
        selected: 'true',
        title: '',
        accept: data[i].allowShare,
        parameters: '',
        related: [],
        value: null,
        format: '',
        options: [],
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
        seqNum: data[i].seqNum
      };

      // thêm sự kiện lấy dữ liệu của combobox
      this.dataForm.push(object);
    }
    this.getDataControl();
  }

  back() {
    this.close();
  }

  submit() {
    const reqObjectData: any = {};
    for (const key in this.form.value) {
      if (key === 'IsActive') {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = this.form.value[key] ? "1" : "0";
      } else if (key === 'Id') {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = this.planningId;
      } else {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = this.form.value[key] ? Basic.lowercaseFirstLetter(this.form.value[key]) : null;
      }
    }

    console.log({ reqObjectData: reqObjectData });
    if (this.isCreatePage) {
      // Tạo mới
      try {
        this.service.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));

            this.planningId = result.data.id;
            this.modeView = "edit";
            this.isDisabledButton = false;
            // this.open();            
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
  //#endregion

  //#region event emitter
  open(data: any) {
    this.isHidden = false;
    this.getStage();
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

    // console.log(data);

    if (this.modeView == 'edit') {
      // console.log('sửa');
      this.isCreatePage = false;
      this.initFormGroup(this.layerFields);
      this.loadData();
    } else {
      // console.log('tạo mới');
      this.isCreatePage = true;
      this.initFormGroup(this.layerFields);
      this.isDisabledButton = true;
      this.form.patchValue({
        StageCode: this.stageCode,
        IsActive: 1
      });
    }

  }

  close() {
    this.isHidden = true;
    // reset value
    this.planningDetail = null
    this.liststageCodes = [];
    this.isDisabledButton = false;
    this.form.reset();
    this.onClose.emit({
      formCall: this.formCall,
      planningCode: this.planningCode,
      planningId: this.planningId
    });
  }

  choseLocation() {
    this.choseLocationIndCltCre.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._marketDetailComponent.unHide();
  }
  //#endregion

  //#region market detail
  openPlanningDetail(type: string) {
    // if (!this.isShowMarketDetail) {
    //   if (type == 'CHO_MOI') {
    //     this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfEtlMark.value
    //   }
    //   else if (type == 'CHO_GIAITOA') {
    //     this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfDslMark.value
    //   }
    //   else if (type == 'CHO_NANGCAP') {
    //     this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfUpgMark.value
    //   }
    //   else if (type == 'CHO_RAKHOIQUYHOACH') {
    //     this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfMarkCanPln.value
    //   }
    //   this.planningCode = this.planningDetail.code;
    //   this._marketDetailComponent.marketCode = this.planningCode;
    //   this._marketDetailComponent.typeMarket = type;
    //   this._marketDetailComponent.open();
    //   this.isShowMarketDetail = !this.isShowMarketDetail;
    // }
    // else this._marketDetailComponent.close();
    this.planningType = type;
    this.onAction.emit({
      action: 'LayerFormDetail',
      planningType: this.planningType,
      planningCode: this.planningCode,
      planningId: this.planningId,
      layerCode: this.layerCode
    });
  }

  closeMarketDetail() {
    this.isShowMarketDetail = false;
    this.loadData();
  }
  //#endregion

  //#region stage, file, target
  async getStage() {
    this.liststageCodes = [];
    try {
      await this.stageService.getList('fromDate', 'desc', '').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.liststageCodes = result.data;
          // const stage = new StageModel();
          // stage.name = this.translate.instant('zoning-management-ind-cluster-stage-select');
          // this.liststageCodes.unshift(stage);
          for (let i = 0; i < this.controls.length; i++) {
            if (this.controls[i].code === "StageCode") {
              this.controls[i].options = this.liststageCodes;
            }
          }
        }
        else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  submitUploadFile($event) {
    if ($event) {
      this.form.controls.attachedFile.setValue($event);
    }
    this.uploadFileModal.close();
  }

  openUploadFileModal() {
    this.uploadFileModal.open();
  }

  downloadFile() {
    if (this.form.controls.attachedFile.value == '' || this.form.controls.attachedFile.value == null) {
      this.toast.error(this.translate.instant('file-download-invalid'))
    }
    else {
      // window.location.href = this.actionFormGroup.controls.attachedFile.value
      window.open(this.form.controls.attachedFile.value)
    }
  }

  openTargetPlanning() {
    this._targetPlanningComponent.planId = this.planningDetail.id;
    // this._targetPlanningComponent.classCode = this.layerCode;
    this._targetPlanningComponent.open(this.layerCode);
  }

  openDiaryPlanning() {
    this._diaryPlanningComponent.planId = this.planningDetail.id;
    // this._diaryPlanningComponent.classCode = this.layerCode;
    this._diaryPlanningComponent.open(this.layerCode);
  }

  loadTarget() {
    try {
      this.targetPlanningService.search("", "", "", this.planningDetail.id, this.layerCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.numberOfTarget = result.data.length;
        }
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  loadDiary() {
    try {
      this.diaryPlanningService.search("", "", "", this.planningDetail.id, this.layerCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.length > 0) {
            this.diary = result.data[result.data.length - 1].updatedAt;
          } else {
            this.diary = "";
          }
        }
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion stage, file, target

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
  getDataControl() {
    this.controls = this.getControls(this.dataForm);
    this.form = this.toFormGroup(this.form, this.controls);
    this.separateField();
    // console.log({ controls: this.controls, form: this.form });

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
    let item;
    this.controls.forEach(element => {

      if (element.key === key) {

        element.value = $event.target.value;
        item = element;
      }
    });

    for (let index = 0; index < item.related.length; index++) {
      // this.loadDuLieuCombobox(item.related[index].ten_thamso, control.value);
    }
  }


  //#endregion dynamic form
}

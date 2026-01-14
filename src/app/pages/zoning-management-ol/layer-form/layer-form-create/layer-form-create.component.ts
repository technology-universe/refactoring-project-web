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
import { ControlBase, ControlDescriptor } from '@app/pages/zoning-management-ol/shared/utils/control-base';
import * as moment from 'moment';
import { PopupConfig } from '@app/pages/zoning-management-ol/reused/popup-data/poup-data.config';
import { Basic } from '@app/core/lib/basic';
import { LayerFormService } from '@app/pages/zoning-management-ol/shared/services/layer-form.service';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadService } from '@app/pages/zoning-management-ol/shared/services/file-upload.service';
import { FieldsService } from '@app/core/services/fields/fields.service';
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
  // file
  file: FilesUploadModelV2;
  fileTemp: File;
  fileUploadName: string = ""; // name file chosed
  fileTypeCode: string = "ZoningManagement";
  isDownload:boolean = true;
  // check permission
  objClass: string = '';
  currentObjClass: ObjClassModel = new ObjClassModel;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  _permissionCreateType: PermissionType = PermissionType.create;
  //#endregion

  // Target && Diary
  numberOfTarget: string;
  diary: string;
  layerSubCode: any;

  constructor(private fileUploadService: FileUploadService, public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
    private authService: AuthService, public toast: ToastrService, public activatedRoute: ActivatedRoute, public translate: TranslateService,
    private stageService: StageService, private layerFormService: LayerFormService, private userPermService: UserPermissionService, private fieldsService: FieldsService) {
  }

  ngOnInit(): void {
    // this.initFormGroup();
    this.layerFormService.childEventListner().subscribe(data => {
      this.isHidden = true;
    });
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    if (!objClass.id) return false;
    return this.userPermService.checkPermission(objClass, type)
  }

  getCurrentObjClass() {
    try {
      this.userPermService.getObjClassByCode(this.objClass, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ObjClassModel[];
          for (let oc of data) {
            if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
              this.currentObjClass = oc;
              break;
            }
          }
          if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }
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
      this.service?.getDetail(this.planningId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.planningDetail = result.data;
          this.controls.forEach(control => {
            for (const [key, value] of Object.entries<any>(this.planningDetail)) {
              if (control.code.toLowerCase() === key.toLocaleLowerCase()) {
                this.form.controls[control.code].setValue(value);
                control.value = value;
                if (control.controlType === "checkbox") this.form.controls[control.code].setValue(Number(value));
                if (key.toLowerCase() === "economicsectors") {
                  const selectedValue = control.options?.filter(options => value?.some(item => item.id === options.id));
                  if (selectedValue?.length > 0) {
                    this.form.controls[control.code].setValue(selectedValue);
                    control.value = selectedValue;
                  }
                }
              }
              if (control.code === "StageCode") {
                this.form.controls["StageCode"].setValue(this.planningDetail.stageCode);
              }
            }
          });
          this.fileUploadName = this.form.controls["AttachedFile"].value;
          this.loadTarget();
          this.loadDiary();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  initFormGroup(data: any) {
    // init dyamic form
    this.dataForm = [];
    for (let i = 0; i < data.length; i++) {
      let controlType = '';
      if (data[i].dataType === 'int' || data[i].dataType === 'double') controlType = 'text';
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
        seqNum: data[i].seqNum,
        apiURL: data[i].apiURL
      };
      if (data[i].apiURL) this.loadOptions(data[i].apiURL);
      // thêm sự kiện lấy dữ liệu của combobox
      this.dataForm.push(object);
    }
    this.getDataControl();
  }

  back() {
    this.close();
  }
  //#endregion

  //#region submit
  private handleSubmit(){
    if(this.fileTemp){
      this.fileUploadService.uploadFile(this.fileTemp, this.fileTypeCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.file = result.data[0];
          let fileUrl = this.file.downloadFileURI;
          this.form.controls["AttachedFile"].setValue(fileUrl);
          let data = this.getData();
          if (this.isCreatePage) {
            this.create(data);
          }else{
            this.update(data);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }else{
      let data = this.getData();
      if (this.isCreatePage) {
        this.create(data);
      }else{
        this.update(data);
      }
    }
    
  }

  private create(data) {
    this.service.create(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;  
        if (result.code == 0) {
          this.toast.success(this.translate.instant("create-success"));
          // this.planningId = result.data.id;
          this.modeView = "edit";
          this.isDisabledButton = false;
          this.isCreatePage = !this.isCreatePage
          this.planningDetail = result.data;
          this.planningCode = result.data.code
          this.planningId = result.data.id
          // this.open();            
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  private update(data) {
    this.service.update(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("update-success"));
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getData(){
    const reqObjectData: any = {};
    for (const [key, value] of Object.entries(this.form.controls)) {
      if (key === 'IsActive') {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = value.value ? "1" : "0";
      } else if (key === 'Id') {
        reqObjectData[Basic.lowercaseFirstLetter(key)] = this.planningId;
      } else {
        const data = value.value ? typeof value.value === 'number' ? value?.value?.toString() : value.value : null;
        reqObjectData[Basic.lowercaseFirstLetter(key)] = data;
      }
    }
    return reqObjectData;
  }
  submit() {
    this.handleSubmit();
  }
  //#endregion

  //#region event emitter
  open(data: any) {
    this.isHidden = false;
    this.getStage();
    this.layerFields = data.layerFields;
    this.layerCode = data.layerCode;
    this.layerSubCode = data.layerSubCode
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
    this.objClass = data.layerCode;
    this.currentObjClass = data.currentObjClass;
    // button download
    this.isDownload = true;
    // file
    this.fileTemp = null;
    this.fileUploadName = '';
    if (this.modeView == 'edit') {
      this.isCreatePage = false;
      this.initFormGroup(this.layerFields);
      this.loadData();
    } else {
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

  //#region detail
  openPlanningDetail(type: string) {
    this.planningType = type;
    this.onAction.emit({
      action: 'LayerFormDetail',
      planningType: this.planningType,
      planningCode: this.planningCode,
      planningId: this.planningId,
      layerCode: this.layerCode,
      layerSubCode: this.layerSubCode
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
    this.stageService.getList('fromDate', 'desc', '').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.liststageCodes = result.data;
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
      this.toast.error(error.message);
    })
  }

  submitUploadFile($event) {
    // if ($event) {
    //   this.form.controls["AttachedFile"].setValue($event);
    // }
    // this.uploadFileModal.close();
    const file = $event;
    if (!file) return;
    this.fileTemp = file;
    this.fileUploadName = this.fileTemp.name;
    this.form.controls["AttachedFile"].setValue(this.fileUploadName);
    this.isDownload = false;
    this.uploadFileModal.close();
  }

  openUploadFileModal() {
    this.uploadFileModal.open();
  }

  downloadFile() {
    if (this.form.controls["AttachedFile"].value == '' || this.form.controls["AttachedFile"].value == null) {
      this.toast.error(this.translate.instant('file-download-invalid'))
    }
    else {
      window.open(this.form.controls["AttachedFile"].value + '?token=' + this.authService.token, '_blank');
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
      this.toast.error(error.message);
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
      this.toast.error(error.message);
    }
  }

  loadOptions(url: string){
    this.fieldsService.getSelectboxForPopupEditor(url).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        const control = this.controls.find(control => control.code === "EconomicSectors");
        if (control) {
          control.options = result.data;
          control.value = result.data.filter(item => control.value?.some(value => value.id === item.id));
          this.formGroupControl?.[control.code]?.setValue(control.value);
        }
      }
    })
  }

  //#endregion stage, file, target

  //#region dynamic form
  toFormGroup(formGroup: FormGroup, controls: ControlBase<any>[]) {
    let defautlActive = false;
    if (this.isCreatePage) defautlActive = true;
    else defautlActive = false;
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
      formGroup.setControl(control.key, formControl);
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
    }

    for (let i = 0; i < numSeparate; i++) {
      this.listLeft.push(this.controls[i]);
    }
    for (let i = numSeparate; i < this.controls.length; i++) {
      this.listRight.push(this.controls[i]);
    }
  }

  checkNotShowingField(field: string) {
    if (this._notShowingFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  disableField(field: string) {
    if (this._disableFields.includes(field)) return true;
    else return false;
  }

  showDetailPlan(field) {
    let obj = { check: false, value: '' }
    for (let check of this._showPlanning) {
      if (check.field.toLowerCase() == field.toLowerCase()) {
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
    // for (let index = 0; index < item.related.length; index++) {
    //   this.loadDuLieuCombobox(item.related[index].ten_thamso, control.value);
    // }
  }
  //#endregion dynamic form
}

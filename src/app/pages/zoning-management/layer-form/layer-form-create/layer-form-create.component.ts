import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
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

  @Input() passStageCode: string;
  @Input() modeView: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltCre = new EventEmitter<object>();

  //#region variable constant
  activeUrl: string = "";
  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  form: FormGroup;
  dataForm: any = [];
  controls: ControlBase<any>[];
  planningDetail: any;
  isHidden: boolean = true;
  isShowMarketDetail: boolean = false;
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

  //#endregion

  // Target && Diary
  numberOfTarget: string;
  diary: string;

  constructor(public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
    private authService: AuthService, public toast: ToastrService, public activatedRoute: ActivatedRoute, public translate: TranslateService,
    private stageService: StageService, private formBuilder: FormBuilder) {
  }

  ngOnInit(): void {
    // this.initFormGroup();
  }

  ngAfterViewInit() {
    this._targetPlanningComponent.passEntry.subscribe(() => {
      this.loadTarget();
    })

    this._diaryPlanningComponent.passEntry.subscribe(() => {
      this.loadDiary();
    })
  }

  //#region validate form group
  get id() {
    return this.actionFormGroup.get('id');
  }

  get code() {
    return this.actionFormGroup.get('code');
  }

  get stageCode() {
    return this.actionFormGroup.get('stageCode');
  }

  get attachedFile() {
    return this.actionFormGroup.get('attachedFile');
  }

  get numOfEtlMark() {
    return this.actionFormGroup.get('numOfEtlMark');
  }

  get numOfMarkCanPln() {
    return this.actionFormGroup.get('numOfMarkCanPln');
  }

  get numOfUpgMark() {
    return this.actionFormGroup.get('numOfUpgMark');
  }

  get numOfDslMark() {
    return this.actionFormGroup.get('numOfDslMark');
  }

  get requiredArea() {
    return this.actionFormGroup.get('requiredArea');
  }

  get costPlanning() {
    return this.actionFormGroup.get('costPlanning');
  }

  get totalMarkPln() {
    return this.actionFormGroup.get('totalMarkPln');
  }

  get isActive() {
    return this.actionFormGroup.get('isActive');
  }

  get actionFormGroupControl() {
    return this.actionFormGroup.controls;
  }
  //#endregion

  //#region load data & crud data
  loadData() {
    try {
      this.service.getDetail(this.planningId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.planningDetail = result.data;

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
    let defautlActive = false;
    if (this.isCreatePage) defautlActive = true;
    else defautlActive = false;
    // this.actionFormGroup = new FormGroup({
    //   id: new FormControl(''),
    //   code: new FormControl('', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]),
    //   stageCode: new FormControl('', [Validators.required]),
    //   attachedFile: new FormControl('', [Validator.FloatValidator]),
    //   numOfEtlMark: new FormControl('0', [Validator.IntegerValidator]),
    //   numOfDslMark: new FormControl('0', [Validator.IntegerValidator]),
    //   numOfUpgMark: new FormControl('0', [Validator.IntegerValidator]),
    //   numOfMarkCanPln: new FormControl('0', [Validator.IntegerValidator]),
    //   requiredArea: new FormControl('', [Validator.FloatValidator]),
    //   costPlanning: new FormControl('', [Validator.FloatValidator]),
    //   totalMarkPln: new FormControl('', [Validator.IntegerValidator]),
    //   isActive: new FormControl(defautlActive),
    // });

    this.actionFormGroup = this.formBuilder.group({
      //numberOfTickets: ['', Validators.required],
      //tickets: new FormArray([])
    });

    // init dyamic form
    for (let i = 0; i < data.length; i++) {
      const object = {
        $id: data[i].id,
        name: data[i].name,
        nameen: data[i].nameEn,
        type: data[i].dataType,
        required: data[i].required,
        display: 'selected',
        selected: 'true',
        title: '',
        accept: data[i].allowShare,
        controlTypeID: data[i].componentUI,
        parameters: '',
        objclasscode: data[i].objClassCode,
        command: '',
        related: [],
        value: null,
        format: '',
        options: [],
        order: data[i].seqNum,
        disabled: false
      };

      // thêm sự kiện lấy dữ liệu của combobox
      this.dataForm.push(object);
    }
    this.getDataControl(this.dataForm);

  }

  back() {
    this.close();
  }

  submit() {
    const form = this.actionFormGroup.value;
    let data = form;

    const reqObjectData = {
      'id': data.id ? data.id : null,
      'code': data.code,
      'stageCode': data.stageCode,
      'attachedFile': data.attachedFile ? data.attachedFile : null,
      'numOfEtlMark': data.numOfEtlMark ? data.numOfEtlMark : null,
      'numOfDslMark': data.numOfDslMark ? data.numOfDslMark : null,
      'numOfUpgMark': data.numOfUpgMark ? data.numOfUpgMark : null,
      'numOfMarkCanPln': data.numOfMarkCanPln ? data.numOfMarkCanPln : null,
      'totalMarkPln': data.totalMarkPln ? data.totalMarkPln.toString() : null,
      'requiredArea': data.requiredArea ? data.requiredArea.toString() : null,
      'costPlanning': data.costPlanning ? data.costPlanning.toString() : null,
      'isActive': data.isActive ? '1' : '0',
    }
    if (data.id.toString() === '') {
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
    this.service = data.service;
    this.objType = data.objType;
    this.planningId = data.planningId;
    this.planningCode = data.planningCode;
    console.log(data);

    if (this.planningId !== "") {
      this.isCreatePage = false;
      this.initFormGroup(this.layerFields);
      this.loadData();
    } else {
      this.isCreatePage = true;
      this.initFormGroup(this.layerFields);
      this.isDisabledButton = true;
      this.actionFormGroup.patchValue({
        stageCode: this.passStageCode
      })
    }

  }

  close() {
    this.isHidden = true;
    // reset value
    this.planningDetail = null
    this.liststageCodes = []
    this.isDisabledButton = false;
    //
    this.onClose.emit();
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
    if (!this.isShowMarketDetail) {
      if (type == 'CHO_MOI') {
        this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfEtlMark.value
      }
      else if (type == 'CHO_GIAITOA') {
        this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfDslMark.value
      }
      else if (type == 'CHO_NANGCAP') {
        this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfUpgMark.value
      }
      else if (type == 'CHO_RAKHOIQUYHOACH') {
        this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfMarkCanPln.value
      }
      this.planningCode = this.planningDetail.code;
      this._marketDetailComponent.marketCode = this.planningCode;
      this._marketDetailComponent.typeMarket = type;
      this._marketDetailComponent.open();
      this.isShowMarketDetail = !this.isShowMarketDetail;
    }
    else this._marketDetailComponent.close();
  }

  closeMarketDetail() {
    this.isShowMarketDetail = false;
    this.loadData();
  }
  //#endregion

  //#region stage, file, target
  getStage() {
    try {
      this.stageService.getList('fromDate', 'desc', '').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.liststageCodes = result.data;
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
      this.actionFormGroup.controls.attachedFile.setValue($event);
    }
    this.uploadFileModal.close();
  }

  openUploadFileModal() {
    this.uploadFileModal.open();
  }

  downloadFile() {
    if (this.actionFormGroup.controls.attachedFile.value == '' || this.actionFormGroup.controls.attachedFile.value == null) {
      this.toast.error(this.translate.instant('file-download-invalid'))
    }
    else {
      // window.location.href = this.actionFormGroup.controls.attachedFile.value
      window.open(this.actionFormGroup.controls.attachedFile.value)
    }
  }

  openTargetPlanning() {
    this._targetPlanningComponent.planId = this.planningDetail.id;
    this._targetPlanningComponent.classCode = "ITPMarketDetail";
    this._targetPlanningComponent.open();
  }

  openDiaryPlanning() {
    this._diaryPlanningComponent.planId = this.planningDetail.id;
    this._diaryPlanningComponent.classCode = "ITPMarketDetail";
    this._diaryPlanningComponent.open();
  }

  loadTarget() {
    try {
      this.targetPlanningService.getListByPlan(this.planningDetail.id, "ITPMarketDetail").subscribe(rs => {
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
      this.diaryPlanningService.getListByPlan(this.planningDetail.id, "ITPMarketDetail").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          //this.diary = result.data.length;
          if (result.data.length > 0) {
            this.diary = result.data[result.data.length - 1].updateAt;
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
    formGroup = formGroup || new FormGroup({});
    controls.forEach(control => {
      const formControl = control.required
        ? new FormControl(control.value || '', Validators.required)
        : new FormControl(control.value || '');
      formGroup.addControl(control.key, formControl);
    });
    return formGroup;
  }

  getControls(descriptors: ControlDescriptor[]) {
    const controls = descriptors.map((descriptor, index) => {
      const options = {
        ...descriptor,
        controlType: descriptor.type,
        key: descriptor.name,
        label: descriptor.title,
        value: descriptor.value,
        required: descriptor.required,
        format: descriptor.format,
        changed: descriptor.changed,
        options: descriptor.options,
        related: descriptor.related,
        command: descriptor.command,
        parameters: descriptor.parameters,
        order: descriptor.order,
        accept: descriptor.accept,
        controlTypeID: descriptor.controlTypeID,
        disabled: descriptor.disabled
      };
      if (descriptor.type === 'datetime') {
        options.value = moment().format('YYYY-MM-DD');
      }
      return new ControlBase(options);
    });

    return controls.filter(x => !!x).sort((a, b) => a.order - b.order);
  }

  // lấy giá trị đổ vào trong control
  getDataControl(any) {

    this.controls = this.getControls(this.dataForm);
    this.form = this.toFormGroup(this.form, this.controls);
    console.log({form: this.form});
    //this.disabledField();

    // setTimeout(() => {
    //   this.selectMacDinh();
    // }, 100);
  }


  //#endregion dynamic form
}

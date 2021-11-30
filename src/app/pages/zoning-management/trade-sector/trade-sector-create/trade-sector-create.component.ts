import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { TradeSectorService } from '@app/pages/zoning-management/shared/services/trade-sector.service';
import { TradeSectorModel } from '../../shared/models/trade-sector.model';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { TreeNode } from 'primeng/api';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { AuthService } from '@core/services/auth/auth.service';
import { TradeSectorDetailComponent } from '../trade-sector-detail/trade-sector-detail.component';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'trade-sector-create',
  templateUrl: './trade-sector-create.component.html',
  styleUrls: ['./trade-sector-create.component.scss']
})
export class TradeSectorCreateComponent implements OnInit {

  /********************************
    **Component thêm, sửa thông tin quy hoạch ngành thương mại**
    ********************************/
  @ViewChild(TradeSectorDetailComponent) _detail;
  @ViewChild(FileUploadComponent) uploadFileModal;
  @ViewChild(TargetPlanningComponent) _targetPlanningComponent;
  @ViewChild(DiaryPlanningComponent) _diaryPlanningComponent;

  @Input() marketId: string;
  @Input() passStageCode: string;
  @Input() modeView: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltCre = new EventEmitter<object>();

  //#region variable constant
  activeUrl: string = "";
  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  marketDetail: TradeSectorModel;
  isHidden: boolean = true;
  isShowDet: boolean = false;
  marketCode: string = "";
  typeMarket: string = "";

  liststageCodes: StageModel[] = []
  isDisabledButton: boolean = false

  // PrimeNG TreeTable trong combobox
  hideTree: boolean;
  loading: boolean;
  treeNodes: TreeNode[] = [];
  selectedNode: TreeNode;
  //#endregion

  // Target && Diary
  numberOfTarget: string;
  numberOfPlanning: string;

  constructor(public service: TradeSectorService, public targetPlanningService: TargetPlanningService,
    public diaryPlanningService: DiaryPlanningService, public toast: ToastrService, public activatedRoute: ActivatedRoute,
    public translate: TranslateService, private stageService: StageService, private authService: AuthService) {
  }

  ngOnInit(): void {
    this.initFormGroup();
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

  get avgGrowOfMRAT() {
    return this.actionFormGroup.get('avgGrowOfMRAT');
  }

  get revOfMRAT() {
    return this.actionFormGroup.get('revOfMRAT');
  }

  get avgGrowOfExp() {
    return this.actionFormGroup.get('avgGrowOfExp');
  }

  get revOfExp() {
    return this.actionFormGroup.get('revOfExp');
  }

  get revOfImp() {
    return this.actionFormGroup.get('revOfImp');
  }

  get note() {
    return this.actionFormGroup.get('note');
  }

  get isActive() {
    return this.actionFormGroup.get('isActive');
  }

  // get createdAt() {
  //   return this.actionFormGroup.get('createdAt')
  // }

  // get updatedAt() {
  //   return this.actionFormGroup.get('updatedAt')
  // }

  get devByZone() {
    return this.actionFormGroup.get('devByZone');
  }

  get devByMarket() {
    return this.actionFormGroup.get('devByMarket');
  }

  get devByEco() {
    return this.actionFormGroup.get('devByEco');
  }

  get devEcom() {
    return this.actionFormGroup.get('devEcom');
  }

  get devMarket() {
    return this.actionFormGroup.get('devMarket');
  }

  get devPetrol() {
    return this.actionFormGroup.get('devPetrol');
  }

  get devExElement() {
    return this.actionFormGroup.get('devExElement');
  }

  get devSupportIns() {
    return this.actionFormGroup.get('devSupportIns');
  }

  get devWithIns() {
    return this.actionFormGroup.get('devWithIns');
  }

  get devWithPlainning() {
    return this.actionFormGroup.get('devWithPlainning');
  }

  get devWithTourist() {
    return this.actionFormGroup.get('devWithTourist');
  }

  get devInfrastructure() {
    return this.actionFormGroup.get('devInfrastructure');
  }

  get capitalAndLand() {
    return this.actionFormGroup.get('capitalAndLand');
  }

  get otherContent() {
    return this.actionFormGroup.get('otherContent');
  }

  get numOfPlanning() {
    return this.actionFormGroup.get('numOfPlanning');
  }

  get actionFormGroupControl() {
    return this.actionFormGroup.controls;
  }
  //#endregion

  //#region load data & crud data
  loadData() {
    try {
      this.service.getDetail(this.marketId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.marketDetail = result.data;
          this.actionFormGroup.setValue({
            'id': this.marketDetail.id,
            'code': this.marketDetail.code,
            'stageCode': this.marketDetail.stageCode,
            'attachedFile': this.marketDetail.attachedFile == null ? '' : this.marketDetail.attachedFile,
            'avgGrowOfMRAT': this.marketDetail.avgGrowOfMRAT == null ? '' : this.marketDetail.avgGrowOfMRAT,
            'revOfMRAT': this.marketDetail.revOfMRAT,
            'avgGrowOfExp': this.marketDetail.avgGrowOfExp,
            'revOfExp': this.marketDetail.revOfExp,
            'revOfImp': this.marketDetail.revOfImp,
            'note': this.marketDetail.note == null ? '' : this.marketDetail.note,
            'isActive': this.marketDetail.isActive == '1' ? true : false,
            // 'createdAt': this.marketDetail.createdAt,
            // 'updatedAt': this.marketDetail.updatedAt,
            'devByZone': !this.marketDetail.devByZone ? '' : this.marketDetail.devByZone,
            'devByMarket': !this.marketDetail.devByMarket ? '' : this.marketDetail.devByMarket,
            'devByEco': !this.marketDetail.devByEco ? '' : this.marketDetail.devByEco,
            'devEcom': !this.marketDetail.devEcom ? '' : this.marketDetail.devEcom,
            'devMarket': !this.marketDetail.devMarket ? '' : this.marketDetail.devMarket,
            'devPetrol': !this.marketDetail.devPetrol ? '' : this.marketDetail.devPetrol,
            'devExElement': !this.marketDetail.devExElement ? '' : this.marketDetail.devExElement,
            'devSupportIns': !this.marketDetail.devSupportIns ? '' : this.marketDetail.devSupportIns,
            'devWithIns': !this.marketDetail.devWithIns ? '' : this.marketDetail.devWithIns,
            'devWithPlainning': !this.marketDetail.devWithPlainning ? '' : this.marketDetail.devWithPlainning,
            'devWithTourist': !this.marketDetail.devWithTourist ? '' : this.marketDetail.devWithTourist,
            'devInfrastructure': !this.marketDetail.devInfrastructure ? '' : this.marketDetail.devInfrastructure,
            'capitalAndLand': !this.marketDetail.capitalAndLand ? '' : this.marketDetail.capitalAndLand,
            'otherContent': !this.marketDetail.otherContent ? '' : this.marketDetail.otherContent,
            'numOfPlanning': !this.marketDetail.numOfPlanning ? '' : this.marketDetail.numOfPlanning,
          });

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

  initFormGroup() {
    let defautlActive = false;
    if (this.isCreatePage) defautlActive = true;
    else defautlActive = false;
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      code: new FormControl('', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]),
      stageCode: new FormControl('', [Validators.required]),
      attachedFile: new FormControl(''),
      avgGrowOfMRAT: new FormControl('', [Validator.FloatValidator]),
      revOfMRAT: new FormControl('', [Validator.FloatValidator]),
      avgGrowOfExp: new FormControl('', [Validator.FloatValidator]),
      revOfExp: new FormControl('', [Validator.FloatValidator]),
      revOfImp: new FormControl('', [Validator.FloatValidator]),
      note: new FormControl(''),
      isActive: new FormControl(defautlActive),
      // createdAt: new FormControl(''),
      // updatedAt: new FormControl(''),
      devByZone: new FormControl(''),
      devByMarket: new FormControl(''),
      devByEco: new FormControl(''),
      devEcom: new FormControl(''),
      devMarket: new FormControl(''),
      devPetrol: new FormControl(''),
      devExElement: new FormControl(''),
      devSupportIns: new FormControl(''),
      devWithIns: new FormControl(''),
      devWithPlainning: new FormControl(''),
      devWithTourist: new FormControl(''),
      devInfrastructure: new FormControl(''),
      capitalAndLand: new FormControl(''),
      otherContent: new FormControl(''),
      numOfPlanning: new FormControl('0', [Validator.IntegerValidator])
    });
  }

  back() {
    this.close()
  }

  submit() {
    const form = this.actionFormGroup.value;
    let data = form as TradeSectorModel;
    if (data) this.trimAndRemoveDoubleSpace(data);
    const reqObjectData = {
      'id': data.id ? data.id : null,
      'code': data.code,
      'stageCode': data.stageCode,
      'attachedFile': data.attachedFile ? data.attachedFile : null,
      'avgGrowOfMRAT': data.avgGrowOfMRAT ? data.avgGrowOfMRAT.toString() : null,
      'revOfMRAT': data.revOfMRAT ? data.revOfMRAT.toString() : null,
      'avgGrowOfExp': data.avgGrowOfExp ? data.avgGrowOfExp.toString() : null,
      'revOfExp': data.revOfExp ? data.revOfExp.toString() : null,
      'revOfImp': data.revOfImp ? data.revOfImp.toString() : null,
      'note': data.note ? data.note : null,
      "isActive": data.isActive ? "1" : "0",
      'devByZone': data.devByZone ? data.devByZone : null,
      'devByMarket': data.devByMarket ? data.devByMarket : null,
      'devByEco': data.devByEco ? data.devByEco : null,
      'devEcom': data.devEcom ? data.devEcom : null,
      'devMarket': data.devMarket ? data.devMarket : null,
      'devPetrol': data.devPetrol ? data.devPetrol : null,
      'devExElement': data.devExElement ? data.devExElement : null,
      'devSupportIns': data.devSupportIns ? data.devSupportIns : null,
      'devWithIns': data.devWithIns ? data.devWithIns : null,
      'devWithPlainning': data.devWithPlainning ? data.devWithPlainning : null,
      'devWithTourist': data.devWithTourist ? data.devWithTourist : null,
      'devInfrastructure': data.devInfrastructure ? data.devInfrastructure : null,
      'capitalAndLand': data.capitalAndLand ? data.capitalAndLand : null,
      'otherContent': data.otherContent ? data.otherContent : null,
      'numOfPlanning': data.numOfPlanning ? data.numOfPlanning : null
    }
    if (data.id.toString() === '') {
      // Tạo mới
      try {
        this.service.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));

            this.marketId = result.data.id;
            this.modeView = "edit";
            this.isDisabledButton = false;
            this.open();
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

            this.close()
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
  open() {
    this.service.marketDetailId = this.marketId
    this.isHidden = false;

    this.getStage()
    if (this.marketId !== "") {
      this.isCreatePage = false;
      this.initFormGroup();
      this.loadData();
    } else {
      this.isCreatePage = true;
      this.initFormGroup();
      this.isDisabledButton = true;
      this.actionFormGroup.patchValue({
        stageCode: this.passStageCode
      })
    }
  }

  close() {
    this.isHidden = true;
    // reset value
    this.marketDetail = null
    this.liststageCodes = []
    this.isDisabledButton = false;
    //
    this.onClose.emit();
  }

  choseLocation() {
    this.choseLocationIndCltCre.emit();
    this.isHidden = true;
  }

  //#region market detail
  openMarketDetail() {
    if (!this.isShowDet) {
      // if (type == 'CHO_MOI') {
      //   this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfEtlMark.value
      // }
      // else if (type == 'CHO_GIAITOA') {
      //   this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfDslMark.value
      // }
      // else if (type == 'CHO_NANGCAP') {
      //   this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfUpgMark.value
      // }
      // else if (type == 'CHO_RAKHOIQUYHOACH') {
      //   this._marketDetailComponent.numOfMarketDetail = this.actionFormGroup.controls.numOfMarkCanPln.value
      // }
      this.marketCode = this.marketDetail.code;
      this._detail.marketCode = this.marketCode;
      //this._marketDetailComponent.typeMarket = type;
      this._detail.open();
      this.isShowDet = !this.isShowDet;
    }
    else this._detail.close();
  }

  closeMarketDetail() {
    this.isShowDet = false;
    this.loadData();
  }
  //#endregion


  getStage() {
    try {
      this.stageService.getList('fromDate', 'desc', '').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.liststageCodes = result.data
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
    this._targetPlanningComponent.planId = this.marketDetail.id;
    this._targetPlanningComponent.classCode = "ITPTradeSectorDetail";
    this._targetPlanningComponent.open();
  }

  openDiaryPlanning() {
    this._diaryPlanningComponent.planId = this.marketDetail.id;
    this._diaryPlanningComponent.classCode = "ITPTradeSectorDetail";
    this._diaryPlanningComponent.open();
  }

  loadTarget() {
    try {
      this.targetPlanningService.getListByPlan(this.marketDetail.id, "ITPTradeSectorDetail").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.numberOfPlanning = result.data.length;
        }
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  loadDiary() {
    try {
      this.diaryPlanningService.getListByPlan(this.marketDetail.id, "ITPTradeSectorDetail").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.numberOfTarget = result.data.length;
        }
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

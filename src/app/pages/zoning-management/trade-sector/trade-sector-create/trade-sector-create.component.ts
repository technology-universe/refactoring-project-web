import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { TradeSectorService } from '@app/pages/zoning-management/shared/services/trade-sector.service';
import { TradeSectorModel } from '../../shared/models/trade-sector.model';
// import { IndustrialClusterDetailComponent } from '../industrial-cluster-detail/industrial-cluster-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { TreeNode } from 'primeng/api';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'trade-sector-create',
  templateUrl: './trade-sector-create.component.html',
  styleUrls: ['./trade-sector-create.component.scss']
})
export class TradeSectorCreateComponent implements OnInit {

  /********************************
    **Component thêm, sửa thông tin quy hoạch ngành thương mại**
    ********************************/
  // @ViewChild(IndustrialClusterDetailComponent) _industrialClusterDetailComponent;
  @ViewChild(FileUploadComponent) uploadFileModal;
  @ViewChild(TargetPlanningComponent) _targetPlanningComponent;
  @ViewChild(DiaryPlanningComponent) _diaryPlanningComponent;

  @Input() indCltId: string;
  @Input() passStageCode: string;
  @Input() modeView: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltCre = new EventEmitter<object>();

  //#region variable constant
  activeUrl: string = "";
  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  tradeSector: TradeSectorModel;
  isHidden: boolean = true;
  isShowIndCltDet: boolean = false;
  industrialClusterCode: string = "";
  typeIndClt: string = "";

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
    return this.actionFormGroup.get('stageCode')
  }

  get attachedFile() {
    return this.actionFormGroup.get('attachedFile');
  }

  get avgGrowOfMRAT() {
    return this.actionFormGroup.get('avgGrowOfMRAT');
  }

  get revOfMRAT() {
    return this.actionFormGroup.get('revOfMRAT')
  }

  get avgGrowOfExp() {
    return this.actionFormGroup.get('avgGrowOfExp')
  }

  get revOfExp() {
    return this.actionFormGroup.get('revOfExp')
  }

  get revOfImp() {
    return this.actionFormGroup.get('revOfImp')
  }

  get note() {
    return this.actionFormGroup.get('note')
  }

  get isActive() {
    return this.actionFormGroup.get('isActive')
  }

  // get createdAt() {
  //   return this.actionFormGroup.get('createdAt')
  // }

  // get updatedAt() {
  //   return this.actionFormGroup.get('updatedAt')
  // }

  get devByZone() {
    return this.actionFormGroup.get('devByZone')
  }

  get devByMarket() {
    return this.actionFormGroup.get('devByMarket')
  }

  get devByEco() {
    return this.actionFormGroup.get('devByEco')
  }

  get devEcom() {
    return this.actionFormGroup.get('devEcom')
  }

  get devMarket() {
    return this.actionFormGroup.get('devMarket')
  }

  get devPetrol() {
    return this.actionFormGroup.get('devPetrol')
  }

  get devExElement() {
    return this.actionFormGroup.get('devExElement')
  }

  get devSupportIns() {
    return this.actionFormGroup.get('devSupportIns')
  }

  get devWithIns() {
    return this.actionFormGroup.get('devWithIns')
  }

  get devWithPlainning() {
    return this.actionFormGroup.get('devWithPlainning')
  }

  get devWithTourist() {
    return this.actionFormGroup.get('devWithTourist')
  }

  get devInfrastructure() {
    return this.actionFormGroup.get('devInfrastructure')
  }

  get capitalAndLand() {
    return this.actionFormGroup.get('capitalAndLand')
  }

  get otherContent() {
    return this.actionFormGroup.get('otherContent')
  }

  get actionFormGroupControl() {
    return this.actionFormGroup.controls;
  }
  //#endregion

  //#region load data & crud data
  loadData() {
    try {
      this.service.getDetail(this.indCltId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.tradeSector = result.data;
          this.actionFormGroup.setValue({
            'id': this.tradeSector.id,
            'code': this.tradeSector.code,
            'stageCode': this.tradeSector.stageCode,
            'attachedFile': this.tradeSector.attachedFile == null ? '' : this.tradeSector.attachedFile,
            'avgGrowOfMRAT': this.tradeSector.avgGrowOfMRAT == null ? '' : this.tradeSector.avgGrowOfMRAT,
            'revOfMRAT': this.tradeSector.revOfMRAT,
            'avgGrowOfExp': this.tradeSector.avgGrowOfExp,
            'revOfExp': this.tradeSector.revOfExp,
            'revOfImp': this.tradeSector.revOfImp,
            'note': this.tradeSector.note == null ? '' : this.tradeSector.note,
            'isActive': this.tradeSector.isActive == '1' ? true : false,
            // 'createdAt': this.tradeSector.createdAt,
            // 'updatedAt': this.tradeSector.updatedAt,
            'devByZone': !this.tradeSector.devByZone ? '' : this.tradeSector.devByZone,
            'devByMarket': !this.tradeSector.devByMarket ? '' : this.tradeSector.devByMarket,
            'devByEco': !this.tradeSector.devByEco ? '' : this.tradeSector.devByEco,
            'devEcom': !this.tradeSector.devEcom ? '' : this.tradeSector.devEcom,
            'devMarket': !this.tradeSector.devMarket ? '' : this.tradeSector.devMarket,
            'devPetrol': !this.tradeSector.devPetrol ? '' : this.tradeSector.devPetrol,
            'devExElement': !this.tradeSector.devExElement ? '' : this.tradeSector.devExElement,
            'devSupportIns': !this.tradeSector.devSupportIns ? '' : this.tradeSector.devSupportIns,
            'devWithIns': !this.tradeSector.devWithIns ? '' : this.tradeSector.devWithIns,
            'devWithPlainning': !this.tradeSector.devWithPlainning ? '' : this.tradeSector.devWithPlainning,
            'devWithTourist': !this.tradeSector.devWithTourist ? '' : this.tradeSector.devWithTourist,
            'devInfrastructure': !this.tradeSector.devInfrastructure ? '' : this.tradeSector.devInfrastructure,
            'capitalAndLand': !this.tradeSector.capitalAndLand ? '' : this.tradeSector.capitalAndLand,
            'otherContent': !this.tradeSector.otherContent ? '' : this.tradeSector.otherContent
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
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      code: new FormControl('', [Validators.required]),
      stageCode: new FormControl('', [Validators.required]),
      attachedFile: new FormControl(''),
      avgGrowOfMRAT: new FormControl('', [Validator.FloatValidator]),
      revOfMRAT: new FormControl('', [Validator.FloatValidator]),
      avgGrowOfExp: new FormControl('', [Validator.FloatValidator]),
      revOfExp: new FormControl('', [Validator.FloatValidator]),
      revOfImp: new FormControl('', [Validator.FloatValidator]),
      note: new FormControl(''),
      isActive: new FormControl('1', [Validators.required]),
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
      otherContent: new FormControl('')
    });
  }

  back() {
    this.close()
  }

  submit() {
    const form = this.actionFormGroup.value;
    let data = form as TradeSectorModel;

    const reqObjectData = {
      'id': data.id ? data.id : null,
      'code': data.code,
      'stageCode': data.stageCode,
      'attachedFile': data.attachedFile ? data.attachedFile : null,
      'avgGrowOfMRAT': data.avgGrowOfMRAT ? data.avgGrowOfMRAT : null,
      'revOfMRAT': data.revOfMRAT ? data.revOfMRAT : null,
      'avgGrowOfExp': data.avgGrowOfExp ? data.avgGrowOfExp : null,
      'revOfExp': data.revOfExp ? data.revOfExp : null,
      'revOfImp': data.revOfImp ? data.revOfImp : null,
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
      'otherContent': data.otherContent ? data.otherContent : null
    }
    if (data.id.toString() === '') {
      // Tạo mới
      try {
        this.service.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));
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
    this.service.tradeSectorId = this.indCltId
    this.isHidden = false;
    this.initFormGroup();
    this.getStage()
    if (this.indCltId !== "") {
      this.isCreatePage = false;
      this.loadData();
    } else {
      this.isCreatePage = true;
      this.isDisabledButton = true;
      this.actionFormGroup.patchValue({
        stageCode: this.passStageCode
      })
    }
  }

  close() {
    this.isHidden = true;
    // reset value
    this.tradeSector = null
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
    // tạm
    // this.isHidden = false;
    // this._industrialClusterDetailComponent.unHide();
  }
  //#endregion

  //#region industrial cluster detail // sẽ xóa
  openIndustrialClusterDetail(type: string) {
    // tạm
    // if (!this.isShowIndCltDet) {
    //     if (type == 'CCN_MOI'){
    //         this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfNewIndClt.value
    //     }
    //     else if (type == 'CCN_CHINHTRANG') {
    //         this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfUpgIndClt.value
    //     }
    //     else if (type == 'CCN_MORONG') {
    //         this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfNewIndCltExp.value
    //     }
    //     else {}
    //     this.industrialClusterCode = this.tradeSector.code;
    //     this._industrialClusterDetailComponent.industrialClusterCode = this.industrialClusterCode;
    //     this._industrialClusterDetailComponent.typeIndClt = type;
    //     this._industrialClusterDetailComponent.open();
    //     this.isShowIndCltDet = !this.isShowIndCltDet;
    // }
    // else this._industrialClusterDetailComponent.close();
  }

  closeIndustrialClusterDetail() {
    this.isCreatePage = false
    this.isShowIndCltDet = false;
    this.indCltId = this.service.tradeSectorId;
    this.getStage();
    this.loadData();
  }
  //#endregion

  //#region primary industry
  openPriIndustry() {
  }
  //#endregion

  changeActive() {
    if (this.actionFormGroup.get('isActive').value === 1) {
      this.actionFormGroup.patchValue({
        isActive: 1,
      });
    } else {
      this.actionFormGroup.patchValue({
        isActive: 0,
      });
    }
  }

  getStage() {
    try {
      this.stageService.getList('name', 'asc', '').subscribe(rs => {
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
    this._targetPlanningComponent.planId = this.tradeSector.id;
    this._targetPlanningComponent.classCode = "ITPIndustrialClusterDetail";
    this._targetPlanningComponent.open();
  }

  openDiaryPlanning() {
    this._diaryPlanningComponent.planId = this.tradeSector.id;
    this._diaryPlanningComponent.classCode = "ITPIndustrialClusterDetail";
    this._diaryPlanningComponent.open();
  }

  loadTarget() {
    try {
      this.targetPlanningService.getListByPlan(this.tradeSector.id, "ITPIndustrialClusterDetail").subscribe(rs => {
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
      this.diaryPlanningService.getListByPlan(this.tradeSector.id, "ITPIndustrialClusterDetail").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.numberOfTarget = result.data.length;
        }
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

}

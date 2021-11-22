import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { TreeNode } from 'primeng/api';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { CareerModel } from '../../shared/models/career.model';
import { IndustrialParkDetailComponent } from '../industrial-park-detail/industrial-park-detail.component';
import { IndustrialParkModel } from '../../shared/models/industrial-park.model';
import { IndustrialParkService } from '../../shared/services/industrial-park.service';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service'

@Component({
    selector: 'industrial-park-create',
    templateUrl: './industrial-park-create.component.html',
    styleUrls: ['./industrial-park-create.component.scss']
})
export class IndustrialParkCreateComponent implements OnInit {
    /********************************
    **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch khu công nghiệp**
    ********************************/
    @ViewChild(IndustrialParkDetailComponent) _industrialParkDetailComponent;
    @ViewChild(FileUploadComponent) uploadFileModal;
    @ViewChild(TargetPlanningComponent) _targetPlanningComponent;
    @ViewChild(DiaryPlanningComponent) _diaryPlanningComponent;

    @Input() indParkId: string;
    @Input() passStageCode: string;
    @Input() modeView: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndParkCre = new EventEmitter<object>();

    //#region variable constant
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    indParkDetail: IndustrialParkModel;
    isHidden: boolean = true;
    isShowIndParkDet: boolean = false;
    industrialParkCode: string = "";
    typeIndPark: string = "";

    liststageCodes: StageModel[] = []
    isDisabledButton: boolean = false

    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    treeNodes: TreeNode[] = [];
    selectedNode: TreeNode;
    //#endregion
    // career
    careers: CareerModel[] = []
    selectedCareer: CareerModel[] = []

    // Target && Diary
    numberOfTarget: string;
    diary: string;

    constructor(public service: IndustrialParkService, public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
        private authService: AuthService, public toast: ToastrService, public activatedRoute: ActivatedRoute, public translate: TranslateService,
        private stageService: StageService) {
    }

    ngOnInit(): void {
        this.initFormGroup();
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

    get numOfNewIndPark() {
        return this.actionFormGroup.get('numOfNewIndPark');
    }

    get accOfIndPark() {
        return this.actionFormGroup.get('accOfIndPark');
    }

    get accOfIndParkLandArea() {
        return this.actionFormGroup.get('accOfIndParkLandArea');
    }

    get fillRate() {
        return this.actionFormGroup.get('fillRate');
    }

    get economicSectors() {
        return this.actionFormGroup.get('economicSectors');
    }

    get maxArea() {
        return this.actionFormGroup.get('maxArea');
    }

    get maxAreaAftExp() {
        return this.actionFormGroup.get('maxAreaAftExp');
    }

    get numOfNewIndParkExp() {
        return this.actionFormGroup.get('numOfNewIndParkExp');
    }

    get numOfUpgIndPark() {
        return this.actionFormGroup.get('numOfUpgIndPark');
    }

    get siteCpstCost() {
        return this.actionFormGroup.get('siteCpstCost');
    }

    get infIvmCost() {
        return this.actionFormGroup.get('infIvmCost');
    }

    get infIvmCostOutSide() {
        return this.actionFormGroup.get('infIvmCostOutSide');
    }

    get upgIndParkCost() {
        return this.actionFormGroup.get('upgIndParkCost');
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
            this.service.getDetail(this.indParkId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.indParkDetail = result.data;

                    this.actionFormGroup.setValue({
                        'id': this.indParkDetail.id,
                        'code': this.indParkDetail.code,
                        'stageCode': this.indParkDetail.stageCode,
                        'attachedFile': this.indParkDetail.attachedFile == null ? '' : this.indParkDetail.attachedFile,
                        'numOfNewIndPark': this.indParkDetail.numOfNewIndPark,
                        'accOfIndPark': this.indParkDetail.accOfIndPark,
                        'accOfIndParkLandArea': this.indParkDetail.accOfIndParkLandArea,
                        'fillRate': this.indParkDetail.fillRate,
                        'maxArea': this.indParkDetail.maxArea,
                        'maxAreaAftExp': this.indParkDetail.maxAreaAftExp,
                        'numOfNewIndParkExp': this.indParkDetail.numOfNewIndParkExp,
                        'numOfUpgIndPark': this.indParkDetail.numOfUpgIndPark,
                        'siteCpstCost': this.indParkDetail.siteCpstCost,
                        'infIvmCost': this.indParkDetail.infIvmCost,
                        'infIvmCostOutSide': this.indParkDetail.infIvmCostOutSide,
                        'upgIndParkCost': this.indParkDetail.upgIndParkCost,
                        'isActive': this.indParkDetail.isActive == '1' ? true : false,
                        economicSectors: this.indParkDetail['economicSectors'].length != 0 ? this.indParkDetail['economicSectors'] : null,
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
            attachedFile: new FormControl('', [Validator.FloatValidator]),
            numOfNewIndPark: new FormControl('0', [Validator.IntegerValidator]),
            accOfIndPark: new FormControl('', [Validator.IntegerValidator]),
            accOfIndParkLandArea: new FormControl('', [Validator.FloatValidator]),
            fillRate: new FormControl('', [Validator.FloatValidator]),
            economicSectors: new FormControl(''),
            maxArea: new FormControl('', [Validator.FloatValidator]),
            maxAreaAftExp: new FormControl('', [Validator.FloatValidator]),
            numOfNewIndParkExp: new FormControl('0', [Validator.IntegerValidator]),
            numOfUpgIndPark: new FormControl('0', [Validator.IntegerValidator]),
            siteCpstCost: new FormControl('', [Validator.FloatValidator]),
            infIvmCost: new FormControl('', [Validator.FloatValidator]),
            infIvmCostOutSide: new FormControl('', [Validator.FloatValidator]),
            upgIndParkCost: new FormControl('', [Validator.FloatValidator]),
            isActive: new FormControl(defautlActive),
        });
    }

    back() {
        this.close();
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as IndustrialParkModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        const reqObjectData = {
            'id': data.id ? data.id : null,
            'code': data.code,
            'stageCode': data.stageCode,
            'attachedFile': data.attachedFile ? data.attachedFile : null,
            'numOfNewIndPark': data.numOfNewIndPark ? data.numOfNewIndPark : null,
            'accOfIndPark': data.accOfIndPark ? data.accOfIndPark.toString() : null,
            'accOfIndParkLandArea': data.accOfIndParkLandArea ? data.accOfIndParkLandArea.toString() : null,
            'fillRate': data.fillRate ? data.fillRate.toString() : null,
            'priIndustry': data.priIndustry ? data.priIndustry : null,
            'maxArea': data.maxArea ? data.maxArea.toString() : null,
            'maxAreaAftExp': data.maxAreaAftExp ? data.maxAreaAftExp.toString() : null,
            'numOfNewIndParkExp': data.numOfNewIndParkExp ? data.numOfNewIndParkExp : null,
            'numOfUpgIndPark': data.numOfUpgIndPark ? data.numOfUpgIndPark : null,
            'siteCpstCost': data.siteCpstCost ? data.siteCpstCost.toString() : null,
            'infIvmCost': data.infIvmCost ? data.infIvmCost.toString() : null,
            'infIvmCostOutSide': data.infIvmCostOutSide ? data.infIvmCostOutSide.toString() : null,
            'upgIndParkCost': data.upgIndParkCost ? data.upgIndParkCost : null,
            "isActive": data.isActive ? "1" : "0",
            economicSectors: this.selectedCareer != [] ? this.selectedCareer : null,
        }
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.indParkId = result.data.id;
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
    open() {
        this.selectedCareer = []
        this.isHidden = false;
        // ngành nghề
        this.getCareers()
        // this.loadNodes();
        this.getStage()
        if (this.indParkId !== "") {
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
        this.indParkDetail = null
        this.liststageCodes = []
        this.isDisabledButton = false;
        //
        this.onClose.emit();
    }

    choseLocation() {
        this.choseLocationIndParkCre.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._industrialParkDetailComponent.unHide();
    }
    //#endregion

    //#region industrial cluster detail
    openIndustrialParkDetail(type: string) {
        if (!this.isShowIndParkDet) {
            if (type == 'KCN_MOI') {
                this._industrialParkDetailComponent.numOfIndParkDetail = this.actionFormGroup.controls.numOfNewIndPark.value;
            }
            else if (type == 'KCN_CHINHTRANG') {
                this._industrialParkDetailComponent.numOfIndParkDetail = this.actionFormGroup.controls.numOfUpgIndPark.value;
            }
            else if (type == 'KCN_MORONG') {
                this._industrialParkDetailComponent.numOfIndParkDetail = this.actionFormGroup.controls.numOfNewIndParkExp.value;
            }
            else { }
            this.industrialParkCode = this.indParkDetail.code;
            this._industrialParkDetailComponent.industrialParkCode = this.industrialParkCode;
            this._industrialParkDetailComponent.typeIndPark = type;
            this._industrialParkDetailComponent.open();
            this.isShowIndParkDet = !this.isShowIndParkDet;
        }
        else this._industrialParkDetailComponent.close();
    }

    closeIndustrialParkDetail() {
        this.isShowIndParkDet = false;
        this.loadData();
    }
    //#endregion

    //#region primary industry
    openPriIndustry() {
        console.log('openPriIndustry open');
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

    // NGÀNH NGHỀ KINH DOANH
    getCareers() {
        try {
            this.service.getCareers('name', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.careers = result.data;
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
        this._targetPlanningComponent.planId = this.indParkDetail.id;
        this._targetPlanningComponent.classCode = "ITPIndustrialClusterDetail";
        this._targetPlanningComponent.open();
    }

    openDiaryPlanning() {
        this._diaryPlanningComponent.planId = this.indParkDetail.id;
        this._diaryPlanningComponent.classCode = "ITPIndustrialClusterDetail";
        this._diaryPlanningComponent.open();
    }

    loadTarget() {
        try {
            this.targetPlanningService.getListByPlan(this.indParkDetail.id, "ITPIndustrialClusterDetail").subscribe(rs => {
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
            this.diaryPlanningService.getListByPlan(this.indParkDetail.id, "ITPIndustrialClusterDetail").subscribe(rs => {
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

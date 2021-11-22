import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { LpgModel } from '../../shared/models/lpg.model';
import { LpgDetailComponent } from '../lpg-detail/lpg-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { LpgService } from '../../shared/services/lpg.service';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
    selector: 'lpg-create',
    templateUrl: './lpg-create.component.html',
    styleUrls: ['./lpg-create.component.scss']
})
export class LpgCreateComponent implements OnInit {

    /********************************
       **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
       ********************************/
    @ViewChild(LpgDetailComponent) _lpgDetail;
    @ViewChild(TargetPlanningComponent) _targetPlanningComponent;
    @ViewChild(DiaryPlanningComponent) _diaryPlanningComponent;

    @Input() lpgId: string;
    @Input() passStageCode: string;
    @Input() modeView: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndCltCre = new EventEmitter<object>();
    @ViewChild(FileUploadComponent) uploadFileModal;

    //#region variable constant
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    lpgDetail: LpgModel;
    isHidden: boolean = true;
    isShowLpgDet: boolean = false;
    lpgCode: string = "";

    liststageCodes: StageModel[] = []
    isDisabledButton: boolean = false

    // Target && Diary
    numberOfTarget: string;
    diary: string;

    constructor(public service: LpgService, public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
        public toast: ToastrService, public activatedRoute: ActivatedRoute, public translate: TranslateService, private stageService: StageService,
        private authService: AuthService) {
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

    get whNumOfNew() {
        return this.actionFormGroup.get('whNumOfNew');
    }

    get whTotalCapacity() {
        return this.actionFormGroup.get('whTotalCapacity');
    }

    get whLandArea() {
        return this.actionFormGroup.get('whLandArea');
    }

    get WhCapital() {
        return this.actionFormGroup.get('WhCapital');
    }

    get whNumOfPlanning() {
        return this.actionFormGroup.get('whNumOfPlanning');
    }

    get fsNumOfNew() {
        return this.actionFormGroup.get('fsNumOfNew');
    }

    get fsLandArea() {
        return this.actionFormGroup.get('fsLandArea');
    }

    get fsCapital() {
        return this.actionFormGroup.get('fsCapital');
    }

    get bfNumOfNew() {
        return this.actionFormGroup.get('bfNumOfNew');
    }

    get bfTotalCapacity() {
        return this.actionFormGroup.get('bfTotalCapacity');
    }

    get bfLandArea() {
        return this.actionFormGroup.get('bfLandArea');
    }

    get bfCapital() {
        return this.actionFormGroup.get('bfCapital');
    }

    get bfNumOfPlanning() {
        return this.actionFormGroup.get('bfNumOfPlanning');
    }

    get pfNumOfNew() {
        return this.actionFormGroup.get('pfNumOfNew');
    }

    get pfTotalCapacity() {
        return this.actionFormGroup.get('pfTotalCapacity');
    }

    get pfLandArea() {
        return this.actionFormGroup.get('pfLandArea');
    }

    get pfCapital() {
        return this.actionFormGroup.get('pfCapital');
    }

    get planningFeedStation() {
        return this.actionFormGroup.get('planningFeedStation');
    }

    get fcNumOfNew() {
        return this.actionFormGroup.get('fcNumOfNew');
    }

    get fcTotalCapacity() {
        return this.actionFormGroup.get('fcTotalCapacity');
    }

    get fcLandArea() {
        return this.actionFormGroup.get('fcLandArea');
    }

    get fcCapital() {
        return this.actionFormGroup.get('fcCapital');
    }

    get fcNumOfPlanning() {
        return this.actionFormGroup.get('fcNumOfPlanning');
    }

    get gsNumOfNew() {
        return this.actionFormGroup.get('gsNumOfNew');
    }

    get gsLandArea() {
        return this.actionFormGroup.get('gsLandArea');
    }

    get gsCapital() {
        return this.actionFormGroup.get('gsCapital');
    }

    get gsRadius() {
        return this.actionFormGroup.get('gsRadius');
    }

    get gsNumOfPeople() {
        return this.actionFormGroup.get('gsNumOfPeople');
    }

    get gsDensity() {
        return this.actionFormGroup.get('gsDensity');
    }

    get gsNumOfDestroy() {
        return this.actionFormGroup.get('gsNumOfDestroy');
    }

    get gsNumOfPlanning() {
        return this.actionFormGroup.get('gsNumOfPlanning');
    }

    get safeDistance() {
        return this.actionFormGroup.get('safeDistance');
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
            this.service.getDetail(this.lpgId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.lpgDetail = result.data;

                    this.actionFormGroup.setValue({
                        id: this.lpgDetail.id,
                        code: this.lpgDetail.code,
                        stageCode: this.lpgDetail.stageCode,
                        attachedFile: this.lpgDetail.attachedFile == null ? '' : this.lpgDetail.attachedFile,
                        whNumOfNew: this.lpgDetail.whNumOfNew,
                        whTotalCapacity: this.lpgDetail.whTotalCapacity,
                        whLandArea: this.lpgDetail.whLandArea,
                        WhCapital: this.lpgDetail.whCapital,
                        whNumOfPlanning: this.lpgDetail.whNumOfPlanning,
                        fsNumOfNew: this.lpgDetail.fsNumOfNew,
                        fsLandArea: this.lpgDetail.fsLandArea,
                        fsCapital: this.lpgDetail.fsCapital,
                        bfNumOfNew: this.lpgDetail.bfNumOfNew,
                        bfTotalCapacity: this.lpgDetail.bfTotalCapacity,
                        bfLandArea: this.lpgDetail.bfLandArea,
                        bfCapital: this.lpgDetail.bfCapital,
                        bfNumOfPlanning: this.lpgDetail.bfNumOfPlanning,
                        pfNumOfNew: this.lpgDetail.pfNumOfNew,
                        pfTotalCapacity: this.lpgDetail.pfTotalCapacity,
                        pfLandArea: this.lpgDetail.pfLandArea,
                        pfCapital: this.lpgDetail.pfCapital,
                        planningFeedStation: this.lpgDetail.pfNumOfPlanning,
                        fcNumOfNew: this.lpgDetail.fcNumOfNew,
                        fcTotalCapacity: this.lpgDetail.fcTotalCapacity,
                        fcLandArea: this.lpgDetail.fcLandArea,
                        fcCapital: this.lpgDetail.fcCapital,
                        fcNumOfPlanning: this.lpgDetail.fcNumOfPlanning,
                        gsNumOfNew: this.lpgDetail.gsNumOfNew,
                        gsLandArea: this.lpgDetail.gsLandArea,
                        gsCapital: this.lpgDetail.gsCapital,
                        gsRadius: this.lpgDetail.gsRadius,
                        gsNumOfPeople: this.lpgDetail.gsNumOfPeople,
                        gsDensity: this.lpgDetail.gsDensity,
                        gsNumOfDestroy: this.lpgDetail.gsNumOfDestroy,
                        gsNumOfPlanning: this.lpgDetail.gsNumOfPlanning,
                        safeDistance: this.lpgDetail.safeDistance,
                        isActive: this.lpgDetail.isActive == '1' ? true : false,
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
            whNumOfNew: new FormControl('0', [Validator.IntegerValidator]),
            whTotalCapacity: new FormControl('', [Validator.FloatValidator]),
            whLandArea: new FormControl('', [Validator.FloatValidator]),
            WhCapital: new FormControl('', [Validator.FloatValidator]),
            whNumOfPlanning: new FormControl('', [Validator.IntegerValidator]),
            fsNumOfNew: new FormControl('0', [Validator.IntegerValidator]),
            fsLandArea: new FormControl('', [Validator.FloatValidator]),
            fsCapital: new FormControl('', [Validator.FloatValidator]),
            bfNumOfNew: new FormControl('0', [Validator.IntegerValidator]),
            bfTotalCapacity: new FormControl('', [Validator.FloatValidator]),
            bfLandArea: new FormControl('', [Validator.FloatValidator]),
            bfCapital: new FormControl('', [Validator.FloatValidator]),
            bfNumOfPlanning: new FormControl('', [Validator.IntegerValidator]),
            pfNumOfNew: new FormControl('0', [Validator.IntegerValidator]),
            pfTotalCapacity: new FormControl('', [Validator.FloatValidator]),
            pfLandArea: new FormControl('', [Validator.FloatValidator]),
            pfCapital: new FormControl('', [Validator.FloatValidator]),
            planningFeedStation: new FormControl('', [Validator.IntegerValidator]),
            fcNumOfNew: new FormControl('0', [Validator.IntegerValidator]),
            fcTotalCapacity: new FormControl('', [Validator.FloatValidator]),
            fcLandArea: new FormControl('', [Validator.FloatValidator]),
            fcCapital: new FormControl('', [Validator.FloatValidator]),
            fcNumOfPlanning: new FormControl('', [Validator.IntegerValidator]),
            gsNumOfNew: new FormControl('0', [Validator.IntegerValidator]),
            gsLandArea: new FormControl('', [Validator.FloatValidator]),
            gsCapital: new FormControl('', [Validator.FloatValidator]),
            gsRadius: new FormControl('', [Validator.FloatValidator]),
            gsNumOfPeople: new FormControl('', [Validator.IntegerValidator]),
            gsDensity: new FormControl('', [Validator.IntegerValidator]),
            gsNumOfDestroy: new FormControl('', [Validator.IntegerValidator]),
            gsNumOfPlanning: new FormControl('', [Validator.IntegerValidator]),
            safeDistance: new FormControl('', [Validator.FloatValidator]),
            isActive: new FormControl(defautlActive),
        });
    }

    back() {
        this.close()
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as LpgModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        const reqObjectData = {
            id: data.id ? data.id : null,
            code: data.code ? data.code : null,
            stageCode: data.stageCode ? data.stageCode : null,
            attachedFile: data.attachedFile ? data.attachedFile : null,
            whNumOfNew: data.whNumOfNew ? data.whNumOfNew.toString() : null,
            whTotalCapacity: data.whTotalCapacity ? data.whTotalCapacity.toString() : null,
            whLandArea: data.whLandArea ? data.whLandArea.toString() : null,
            whCapital: data.whCapital ? data.whCapital.toString() : null,
            whNumOfPlanning: data.whNumOfPlanning ? data.whNumOfPlanning.toString() : null,
            fsNumOfNew: data.fsNumOfNew ? data.fsNumOfNew.toString() : null,
            fsLandArea: data.fsLandArea ? data.fsLandArea.toString() : null,
            fsCapital: data.fsCapital ? data.fsCapital.toString() : null,
            bfNumOfNew: data.bfNumOfNew ? data.bfNumOfNew.toString() : null,
            bfTotalCapacity: data.bfTotalCapacity ? data.bfTotalCapacity.toString() : null,
            bfLandArea: data.bfLandArea ? data.bfLandArea.toString() : null,
            bfCapital: data.bfCapital ? data.bfCapital.toString() : null,
            bfNumOfPlanning: data.bfNumOfPlanning ? data.bfNumOfPlanning.toString() : null,
            pfNumOfNew: data.pfNumOfNew ? data.pfNumOfNew.toString() : null,
            pfTotalCapacity: data.pfTotalCapacity ? data.pfTotalCapacity.toString() : null,
            pfLandArea: data.pfLandArea ? data.pfLandArea.toString() : null,
            pfCapital: data.pfCapital ? data.pfCapital.toString() : null,
            pfNumOfPlanning: data.pfNumOfPlanning ? data.pfNumOfPlanning.toString() : null,
            fcNumOfNew: data.fcNumOfNew ? data.fcNumOfNew.toString() : null,
            fcTotalCapacity: data.fcTotalCapacity ? data.fcTotalCapacity.toString() : null,
            fcLandArea: data.fcLandArea ? data.fcLandArea.toString() : null,
            fcCapital: data.fcCapital ? data.fcCapital.toString() : null,
            fcNumOfPlanning: data.fcNumOfPlanning ? data.fcNumOfPlanning.toString() : null,
            gsNumOfNew: data.gsNumOfNew ? data.gsNumOfNew.toString() : null,
            gsLandArea: data.gsLandArea ? data.gsLandArea.toString() : null,
            gsCapital: data.gsCapital ? data.gsCapital.toString() : null,
            gsRadius: data.gsRadius ? data.gsRadius.toString() : null,
            gsNumOfPeople: data.gsNumOfPeople ? data.gsNumOfPeople.toString() : null,
            gsDensity: data.gsDensity ? data.gsDensity.toString() : null,
            gsNumOfDestroy: data.gsNumOfDestroy ? data.gsNumOfDestroy.toString() : null,
            gsNumOfPlanning: data.gsNumOfPlanning ? data.gsNumOfPlanning.toString() : null,
            safeDistance: data.safeDistance ? data.safeDistance.toString() : null,
            isActive: data.isActive ? "1" : "0",
        }
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.lpgId = result.data.id;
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
        window.scroll(0, 0);
        this.isHidden = false;
        // ngành nghề
        this.getStage()
        if (this.lpgId !== "") {
            this.isCreatePage = false;
            this.initFormGroup();
            this.loadData();
        } else {
            this.isCreatePage = true;
            this.isDisabledButton = true;
            this.initFormGroup();
            this.actionFormGroup.patchValue({
                stageCode: this.passStageCode
            })
        }
    }

    close() {
        this.isHidden = true;
        // reset value
        this.lpgDetail = null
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
        this._lpgDetail.unHide();
    }
    //#endregion

    //#region industrial cluster detail
    openLPGDetail(type: string) {
        if (!this.isShowLpgDet) {
            if (type == 'LPG_KHOMOI') {
                this._lpgDetail.numOfLpgDetail = this.actionFormGroup.controls.whNumOfNew.value
            }
            else if (type == 'LPG_TRAMCHIETNAPMOI') {
                this._lpgDetail.numOfLpgDetail = this.actionFormGroup.controls.fsNumOfNew.value
            }
            else if (type == 'LPG_KHOTHANHPHAMMOI') {
                this._lpgDetail.numOfLpgDetail = this.actionFormGroup.controls.bfNumOfNew.value
            }
            else if (type == 'LPG_TRAMDUONGONGMOI') {
                this._lpgDetail.numOfLpgDetail = this.actionFormGroup.controls.pfNumOfNew.value
            }
            else if (type == 'LPG_TRAMOTOMOI') {
                this._lpgDetail.numOfLpgDetail = this.actionFormGroup.controls.fcNumOfNew.value
            }
            else if (type == 'LPG_CUAHANGMOI') {
                this._lpgDetail.numOfLpgDetail = this.actionFormGroup.controls.gsNumOfNew.value
            }

            this.lpgCode = this.lpgDetail.code;
            this._lpgDetail.lpgCode = this.lpgCode;
            this._lpgDetail.typeLpg = type;
            this._lpgDetail.open();
            this.isShowLpgDet = !this.isShowLpgDet;
        }
        else this._lpgDetail.close();
    }

    closeLPGDetail() {
        this.isShowLpgDet = false;
        this.loadData();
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
            window.open(this.actionFormGroup.controls.attachedFile.value);
        }
    }


    openTargetPlanning() {
        this._targetPlanningComponent.planId = this.lpgDetail.id;
        this._targetPlanningComponent.classCode = "ITPLpgDetail";
        this._targetPlanningComponent.open();
    }

    openDiaryPlanning() {
        this._diaryPlanningComponent.planId = this.lpgDetail.id;
        this._diaryPlanningComponent.classCode = "ITPLpgDetail";
        this._diaryPlanningComponent.open();
    }

    loadTarget() {
        try {
            this.targetPlanningService.getListByPlan(this.lpgDetail.id, "ITPLpgDetail").subscribe(rs => {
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
            this.diaryPlanningService.getListByPlan(this.lpgDetail.id, "ITPLpgDetail").subscribe(rs => {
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

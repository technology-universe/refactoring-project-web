import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { MallDetailComponent } from '../mall-detail/mall-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { MallModel } from '../../shared/models/mall.model';
import { MallService } from '../../shared/services/mall.service';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
    selector: 'mall-create',
    templateUrl: './mall-create.component.html',
    styleUrls: ['./mall-create.component.scss']
})
export class MallCreateComponent implements OnInit {

    /********************************
     **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
     ********************************/
    @ViewChild(MallDetailComponent) _mallDetailComponent;
    @ViewChild(FileUploadComponent) uploadFileModal;
    @ViewChild(TargetPlanningComponent) _targetPlanningComponent;
    @ViewChild(DiaryPlanningComponent) _diaryPlanningComponent;

    @Input() mallId: string;
    @Input() passStageCode: string;
    @Input() modeView: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndCltCre = new EventEmitter<object>();

    //#region variable constant
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    mallDetail: MallModel;
    isHidden: boolean = true;
    isShowMallDetail: boolean = false;
    mallCode: string = "";
    typeMall: string = "";

    liststageCodes: StageModel[] = []
    isDisabledButton: boolean = false

    //#endregion

    // Target && Diary
    numberOfTarget: string;
    diary: string;

    constructor(public service: MallService, public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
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
        return this.actionFormGroup.get('stageCode')
    }

    get attachedFile() {
        return this.actionFormGroup.get('attachedFile');
    }

    get numOfEtlMalls() {
        return this.actionFormGroup.get('numOfEtlMalls');
    }

    get numOfMallsCanPln() {
        return this.actionFormGroup.get('numOfMallsCanPln');
    }

    get numOfUpgMalls() {
        return this.actionFormGroup.get('numOfUpgMalls');
    }

    get numOfDslMalls() {
        return this.actionFormGroup.get('numOfDslMalls');
    }

    get requiredArea() {
        return this.actionFormGroup.get('requiredArea');
    }

    get costPlanning() {
        return this.actionFormGroup.get('costPlanning');
    }

    get totalMallsPln() {
        return this.actionFormGroup.get('totalMallsPln');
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
            this.service.getDetail(this.mallId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.mallDetail = result.data;

                    this.actionFormGroup.setValue({
                        id: this.mallDetail.id,
                        code: this.mallDetail.code,
                        stageCode: this.mallDetail.stageCode,
                        attachedFile: this.mallDetail.attachedFile == null ? '' : this.mallDetail.attachedFile,
                        numOfEtlMalls: this.mallDetail.numOfEtlMalls,
                        numOfDslMalls: this.mallDetail.numOfDslMalls,
                        numOfUpgMalls: this.mallDetail.numOfUpgMalls,
                        numOfMallsCanPln: this.mallDetail.numOfMallsCanPln,
                        requiredArea: this.mallDetail.requiredArea,
                        costPlanning: this.mallDetail.costPlanning,
                        totalMallsPln: this.mallDetail.totalMallsPln,
                        isActive: this.mallDetail.isActive == '1' ? true : false,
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
            numOfEtlMalls: new FormControl('0', [Validator.IntegerValidator]),
            numOfDslMalls: new FormControl('0', [Validator.IntegerValidator]),
            numOfUpgMalls: new FormControl('0', [Validator.IntegerValidator]),
            numOfMallsCanPln: new FormControl('0', [Validator.IntegerValidator]),
            requiredArea: new FormControl('', [Validator.FloatValidator]),
            costPlanning: new FormControl('', [Validator.FloatValidator]),
            totalMallsPln: new FormControl('', [Validator.IntegerValidator]),
            isActive: new FormControl(defautlActive),
        });
    }

    back() {
        this.close();
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as MallModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        const reqObjectData = {
            'id': data.id ? data.id : null,
            'code': data.code,
            'stageCode': data.stageCode,
            'attachedFile': data.attachedFile ? data.attachedFile : null,
            'numOfEtlMalls': data.numOfEtlMalls ? data.numOfEtlMalls : null,
            'numOfDslMalls': data.numOfDslMalls ? data.numOfDslMalls : null,
            'numOfUpgMalls': data.numOfUpgMalls ? data.numOfUpgMalls : null,
            'numOfMallsCanPln': data.numOfMallsCanPln ? data.numOfMallsCanPln : null,
            'totalMallsPln': data.totalMallsPln ? data.totalMallsPln.toString() : null,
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

                        this.mallId = result.data.id;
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
        this.isHidden = false;
        this.getStage();
        if (this.mallId !== "") {
            this.isCreatePage = false;
            this.initFormGroup();
            this.loadData();
        } else {
            this.isCreatePage = true;
            this.initFormGroup();
            this.isDisabledButton = true;
            this.actionFormGroup.patchValue({
                stageCode: this.passStageCode
            });
        }
    }

    close() {
        this.isHidden = true;
        // reset value
        this.mallDetail = null;
        this.liststageCodes = [];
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
        this._mallDetailComponent.unHide();
    }
    //#endregion

    //#region mall detail
    openMallDetail(type: string) {
        if (!this.isShowMallDetail) {
            if (type == 'TTTM_MOI') {
                this._mallDetailComponent.numOfMallDetail = this.actionFormGroup.controls.numOfEtlMalls.value
            }
            else if (type == 'TTTM_GIAITOA') {
                this._mallDetailComponent.numOfMallDetail = this.actionFormGroup.controls.numOfDslMalls.value
            }
            else if (type == 'TTTM_NANGCAP') {
                this._mallDetailComponent.numOfMallDetail = this.actionFormGroup.controls.numOfUpgMalls.value
            }
            else if (type == 'TTTM_RAKHOIQUYHOACH') {
                this._mallDetailComponent.numOfMallDetail = this.actionFormGroup.controls.numOfMallsCanPln.value
            }
            this.mallCode = this.mallDetail.code;
            this._mallDetailComponent.mallCode = this.mallCode;
            this._mallDetailComponent.typeMall = type;
            this._mallDetailComponent.open();
            this.isShowMallDetail = !this.isShowMallDetail;
        }
        else this._mallDetailComponent.close();
    }

    closeMallDetail() {
        this.isShowMallDetail = false;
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
        this._targetPlanningComponent.planId = this.mallDetail.id;
        this._targetPlanningComponent.classCode = "ITPMallDetail";
        this._targetPlanningComponent.open();
    }

    openDiaryPlanning() {
        this._diaryPlanningComponent.planId = this.mallDetail.id;
        this._diaryPlanningComponent.classCode = "ITPMallDetail";
        this._diaryPlanningComponent.open();
    }

    loadTarget() {
        try {
            this.targetPlanningService.getListByPlan(this.mallDetail.id, "ITPMallDetail").subscribe(rs => {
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
            this.diaryPlanningService.getListByPlan(this.mallDetail.id, "ITPMallDetail").subscribe(rs => {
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

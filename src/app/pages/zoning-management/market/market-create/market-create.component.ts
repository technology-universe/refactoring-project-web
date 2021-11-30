import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { MarketDetailComponent } from '../market-detail/market-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { MarketModel } from '../../shared/models/market.model';
import { MarketService } from '../../shared/services/market.service';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
    selector: 'market-create',
    templateUrl: './market-create.component.html',
    styleUrls: ['./market-create.component.scss']
})
export class MarketCreateComponent implements OnInit {

    /********************************
     **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
     ********************************/
    @ViewChild(MarketDetailComponent) _marketDetailComponent;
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
    marketDetail: MarketModel;
    isHidden: boolean = true;
    isShowMarketDetail: boolean = false;
    marketCode: string = "";
    typeMarket: string = "";

    liststageCodes: StageModel[] = []
    isDisabledButton: boolean = false

    //#endregion

    // Target && Diary
    numberOfTarget: string;
    diary: string;

    constructor(public service: MarketService, public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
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
            this.service.getDetail(this.marketId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.marketDetail = result.data;

                    this.actionFormGroup.setValue({
                        id: this.marketDetail.id,
                        code: this.marketDetail.code,
                        stageCode: this.marketDetail.stageCode,
                        attachedFile: this.marketDetail.attachedFile == null ? '' : this.marketDetail.attachedFile,
                        numOfEtlMark: this.marketDetail.numOfEtlMark,
                        numOfDslMark: this.marketDetail.numOfDslMark,
                        numOfUpgMark: this.marketDetail.numOfUpgMark,
                        numOfMarkCanPln: this.marketDetail.numOfMarkCanPln,
                        requiredArea: this.marketDetail.requiredArea,
                        costPlanning: this.marketDetail.costPlanning,
                        totalMarkPln: this.marketDetail.totalMarkPln,
                        isActive: this.marketDetail.isActive == '1' ? true : false,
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
            numOfEtlMark: new FormControl('0', [Validator.IntegerValidator]),
            numOfDslMark: new FormControl('0', [Validator.IntegerValidator]),
            numOfUpgMark: new FormControl('0', [Validator.IntegerValidator]),
            numOfMarkCanPln: new FormControl('0', [Validator.IntegerValidator]),
            requiredArea: new FormControl('', [Validator.FloatValidator]),
            costPlanning: new FormControl('', [Validator.FloatValidator]),
            totalMarkPln: new FormControl('', [Validator.IntegerValidator]),
            isActive: new FormControl(defautlActive),
        });
    }

    back() {
        this.close();
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as MarketModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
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
        this.marketDetail = null;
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
        this._marketDetailComponent.unHide();
    }
    //#endregion

    //#region market detail
    openMarketDetail(type: string) {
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
            this.marketCode = this.marketDetail.code;
            this._marketDetailComponent.marketCode = this.marketCode;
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
        this._targetPlanningComponent.planId = this.marketDetail.id;
        this._targetPlanningComponent.classCode = "ITPMarketDetail";
        this._targetPlanningComponent.open();
    }

    openDiaryPlanning() {
        this._diaryPlanningComponent.planId = this.marketDetail.id;
        this._diaryPlanningComponent.classCode = "ITPMarketDetail";
        this._diaryPlanningComponent.open();
    }

    loadTarget() {
        try {
            this.targetPlanningService.getListByPlan(this.marketDetail.id, "ITPMarketDetail").subscribe(rs => {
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
            this.diaryPlanningService.getListByPlan(this.marketDetail.id, "ITPMarketDetail").subscribe(rs => {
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

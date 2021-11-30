import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { SupermarketDetailComponent } from '../supermarket-detail/supermarket-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { SupermarketModel } from '../../shared/models/supermarket.model';
import { SupermarketService } from '../../shared/services/supermarket.service';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
    selector: 'supermarket-create',
    templateUrl: './supermarket-create.component.html',
    styleUrls: ['./supermarket-create.component.scss']
})
export class SupermarketCreateComponent implements OnInit {

    /********************************
     **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
     ********************************/
    @ViewChild(SupermarketDetailComponent) _supermarketDetailComponent;
    @ViewChild(FileUploadComponent) uploadFileModal;
    @ViewChild(TargetPlanningComponent) _targetPlanningComponent;
    @ViewChild(DiaryPlanningComponent) _diaryPlanningComponent;

    @Input() supermarketId: string;
    @Input() passStageCode: string;
    @Input() modeView: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndCltCre = new EventEmitter<object>();

    //#region variable constant
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    supermarketDetail: SupermarketModel;
    isHidden: boolean = true;
    isShowSupermarketDetail: boolean = false;
    supermarketCode: string = "";
    typeSupermarket: string = "";

    liststageCodes: StageModel[] = []
    isDisabledButton: boolean = false

    //#endregion

    // Target && Diary
    numberOfTarget: string;
    diary: string;

    constructor(public service: SupermarketService, public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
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

    get numOfEtlSupMark() {
        return this.actionFormGroup.get('numOfEtlSupMark');
    }

    get numOfSupMarkCanPln() {
        return this.actionFormGroup.get('numOfSupMarkCanPln');
    }

    get numOfUpgSupMark() {
        return this.actionFormGroup.get('numOfUpgSupMark');
    }

    get numOfDslSupMark() {
        return this.actionFormGroup.get('numOfDslSupMark');
    }

    get requiredArea() {
        return this.actionFormGroup.get('requiredArea');
    }

    get costPlanning() {
        return this.actionFormGroup.get('costPlanning');
    }

    get totalSupMarkPln() {
        return this.actionFormGroup.get('totalSupMarkPln');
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
            this.service.getDetail(this.supermarketId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.supermarketDetail = result.data;

                    this.actionFormGroup.setValue({
                        id: this.supermarketDetail.id,
                        code: this.supermarketDetail.code,
                        stageCode: this.supermarketDetail.stageCode,
                        attachedFile: this.supermarketDetail.attachedFile == null ? '' : this.supermarketDetail.attachedFile,
                        numOfEtlSupMark: this.supermarketDetail.numOfEtlSupMark,
                        numOfDslSupMark: this.supermarketDetail.numOfDslSupMark,
                        numOfUpgSupMark: this.supermarketDetail.numOfUpgSupMark,
                        numOfSupMarkCanPln: this.supermarketDetail.numOfSupMarkCanPln,
                        requiredArea: this.supermarketDetail.requiredArea,
                        costPlanning: this.supermarketDetail.costPlanning,
                        totalSupMarkPln: this.supermarketDetail.totalSupMarkPln,
                        isActive: this.supermarketDetail.isActive == '1' ? true : false,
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
            numOfEtlSupMark: new FormControl('0', [Validator.IntegerValidator]),
            numOfDslSupMark: new FormControl('0', [Validator.IntegerValidator]),
            numOfUpgSupMark: new FormControl('0', [Validator.IntegerValidator]),
            numOfSupMarkCanPln: new FormControl('0', [Validator.IntegerValidator]),
            requiredArea: new FormControl('', [Validator.FloatValidator]),
            costPlanning: new FormControl('', [Validator.FloatValidator]),
            totalSupMarkPln: new FormControl('', [Validator.IntegerValidator]),
            isActive: new FormControl(defautlActive),
        });
    }

    back() {
        this.close();
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as SupermarketModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        const reqObjectData = {
            'id': data.id ? data.id : null,
            'code': data.code,
            'stageCode': data.stageCode,
            'attachedFile': data.attachedFile ? data.attachedFile : null,
            'numOfEtlSupMark': data.numOfEtlSupMark ? data.numOfEtlSupMark : null,
            'numOfDslSupMark': data.numOfDslSupMark ? data.numOfDslSupMark : null,
            'numOfUpgSupMark': data.numOfUpgSupMark ? data.numOfUpgSupMark : null,
            'numOfSupMarkCanPln': data.numOfSupMarkCanPln ? data.numOfSupMarkCanPln : null,
            'totalSupMarkPln': data.totalSupMarkPln ? data.totalSupMarkPln.toString() : null,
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

                        this.supermarketId = result.data.id;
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
        if (this.supermarketId !== "") {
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
        this.supermarketDetail = null;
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
        this._supermarketDetailComponent.unHide();
    }
    //#endregion

    //#region supermarket detail
    openSupermarketDetail(type: string) {
        if (!this.isShowSupermarketDetail) {
            if (type == 'SIEUTHI_MOI') {
                this._supermarketDetailComponent.numOfSupermarketDetail = this.actionFormGroup.controls.numOfEtlSupMark.value
            }
            else if (type == 'SIEUTHI_GIAITOA') {
                this._supermarketDetailComponent.numOfSupermarketDetail = this.actionFormGroup.controls.numOfDslSupMark.value
            }
            else if (type == 'SIEUTHI_NANGCAP') {
                this._supermarketDetailComponent.numOfSupermarketDetail = this.actionFormGroup.controls.numOfUpgSupMark.value
            }
            else if (type == 'SIEUTHI_RAKHOIQUYHOACH') {
                this._supermarketDetailComponent.numOfSupermarketDetail = this.actionFormGroup.controls.numOfSupMarkCanPln.value
            }
            this.supermarketCode = this.supermarketDetail.code;
            this._supermarketDetailComponent.supermarketCode = this.supermarketCode;
            this._supermarketDetailComponent.typeSupermarket = type;
            this._supermarketDetailComponent.open();
            this.isShowSupermarketDetail = !this.isShowSupermarketDetail;
        }
        else this._supermarketDetailComponent.close();
    }

    closeSupermarketDetail() {
        this.isShowSupermarketDetail = false;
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
        this._targetPlanningComponent.planId = this.supermarketDetail.id;
        this._targetPlanningComponent.classCode = "ITPSupermarketDetail";
        this._targetPlanningComponent.open();
    }

    openDiaryPlanning() {
        this._diaryPlanningComponent.planId = this.supermarketDetail.id;
        this._diaryPlanningComponent.classCode = "ITPSupermarketDetail";
        this._diaryPlanningComponent.open();
    }

    loadTarget() {
        try {
            this.targetPlanningService.getListByPlan(this.supermarketDetail.id, "ITPSupermarketDetail").subscribe(rs => {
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
            this.diaryPlanningService.getListByPlan(this.supermarketDetail.id, "ITPSupermarketDetail").subscribe(rs => {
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

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { IndustrialClustersService } from '../../shared/services/industrial-clusters.service';
import { IndustrialClustersModel } from '../../shared/models/industrial-clusters.model';
// import { formatDate } from '@angular/common';
import { IndustrialClusterDetailComponent } from '../industrial-cluster-detail/industrial-cluster-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { TreeNode } from 'primeng/api';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { CareerModel } from '../../shared/models/career.model';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
    selector: 'industrial-clusters-create',
    templateUrl: './industrial-clusters-create.component.html',
    styleUrls: ['./industrial-clusters-create.component.scss']
})
export class IndustrialClustersCreateComponent implements OnInit {
    /********************************
    **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
    ********************************/
    @ViewChild(IndustrialClusterDetailComponent) _industrialClusterDetailComponent;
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
    indClusterDetail: IndustrialClustersModel;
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
    // career
    careers: CareerModel[] = []
    selectedCareer: CareerModel[] = []

    // Target && Diary
    numberOfTarget: string;
    diary: string;

    constructor(public service: IndustrialClustersService, public targetPlanningService: TargetPlanningService, public diaryPlanningService: DiaryPlanningService,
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

    get numOfNewIndClt() {
        return this.actionFormGroup.get('numOfNewIndClt');
    }

    get accOfIndClt() {
        return this.actionFormGroup.get('accOfIndClt');
    }

    get accOfIndCltLandArea() {
        return this.actionFormGroup.get('accOfIndCltLandArea');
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

    get numOfNewIndCltExp() {
        return this.actionFormGroup.get('numOfNewIndCltExp');
    }

    get numOfUpgIndClt() {
        return this.actionFormGroup.get('numOfUpgIndClt');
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

    get upgIndCltCost() {
        return this.actionFormGroup.get('upgIndCltCost');
    }

    get isActive() {
        return this.actionFormGroup.get('isActive');
    }

    get createdAt() {
        return this.actionFormGroup.get('createdAt');
    }

    get updatedAt() {
        return this.actionFormGroup.get('updatedAt');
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
                    this.indClusterDetail = result.data;

                    this.actionFormGroup.setValue({
                        'id': this.indClusterDetail.id,
                        'code': this.indClusterDetail.code,
                        'stageCode': this.indClusterDetail.stageCode,
                        'attachedFile': this.indClusterDetail.attachedFile == null ? '' : this.indClusterDetail.attachedFile,
                        'numOfNewIndClt': this.indClusterDetail.numOfNewIndClt,
                        'accOfIndClt': this.indClusterDetail.accOfIndClt,
                        'accOfIndCltLandArea': this.indClusterDetail.accOfIndCltLandArea,
                        'fillRate': this.indClusterDetail.fillRate,
                        'maxArea': this.indClusterDetail.maxArea,
                        'maxAreaAftExp': this.indClusterDetail.maxAreaAftExp,
                        'numOfNewIndCltExp': this.indClusterDetail.numOfNewIndCltExp,
                        'numOfUpgIndClt': this.indClusterDetail.numOfUpgIndClt,
                        'siteCpstCost': this.indClusterDetail.siteCpstCost,
                        'infIvmCost': this.indClusterDetail.infIvmCost,
                        'infIvmCostOutSide': this.indClusterDetail.infIvmCostOutSide,
                        'upgIndCltCost': this.indClusterDetail.upgIndCltCost,
                        'isActive': this.indClusterDetail.isActive == '1' ? true : false,
                        'createdAt': this.indClusterDetail.createdAt,
                        'updatedAt': this.indClusterDetail.updatedAt,
                        economicSectors: this.indClusterDetail['economicSectors'].length != 0 ? this.indClusterDetail['economicSectors'] : null,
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
            numOfNewIndClt: new FormControl('0', [Validator.IntegerValidator]),
            accOfIndClt: new FormControl('', [Validator.IntegerValidator]),
            accOfIndCltLandArea: new FormControl('', [Validator.FloatValidator]),
            fillRate: new FormControl('', [Validator.FloatValidator]),
            economicSectors: new FormControl(''),
            maxArea: new FormControl('', [Validator.FloatValidator]),
            maxAreaAftExp: new FormControl('', [Validator.FloatValidator]),
            numOfNewIndCltExp: new FormControl('0', [Validator.IntegerValidator]),
            numOfUpgIndClt: new FormControl('0', [Validator.IntegerValidator]),
            siteCpstCost: new FormControl('', [Validator.FloatValidator]),
            infIvmCost: new FormControl('', [Validator.FloatValidator]),
            infIvmCostOutSide: new FormControl('', [Validator.FloatValidator]),
            upgIndCltCost: new FormControl('', [Validator.FloatValidator]),
            isActive: new FormControl(defautlActive),
            createdAt: new FormControl(''),
            updatedAt: new FormControl('')
        });
    }

    back() {
        this.close();
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as IndustrialClustersModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        const reqObjectData = {
            'id': data.id ? data.id : null,
            'code': data.code,
            'stageCode': data.stageCode,
            'attachedFile': data.attachedFile ? data.attachedFile : null,
            'numOfNewIndClt': data.numOfNewIndClt ? data.numOfNewIndClt : null,
            'accOfIndClt': data.accOfIndClt ? data.accOfIndClt.toString() : null,
            'accOfIndCltLandArea': data.accOfIndCltLandArea ? data.accOfIndCltLandArea.toString() : null,
            'fillRate': data.fillRate ? data.fillRate.toString() : null,
            'priIndustry': data.priIndustry ? data.priIndustry : null,
            'maxArea': data.maxArea ? data.maxArea.toString() : null,
            'maxAreaAftExp': data.maxAreaAftExp ? data.maxAreaAftExp.toString() : null,
            'numOfNewIndCltExp': data.numOfNewIndCltExp ? data.numOfNewIndCltExp : null,
            'numOfUpgIndClt': data.numOfUpgIndClt ? data.numOfUpgIndClt : null,
            'siteCpstCost': data.siteCpstCost ? data.siteCpstCost.toString() : null,
            'infIvmCost': data.infIvmCost ? data.infIvmCost.toString() : null,
            'infIvmCostOutSide': data.infIvmCostOutSide ? data.infIvmCostOutSide.toString() : null,
            'upgIndCltCost': data.upgIndCltCost ? data.upgIndCltCost : null,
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

                        this.indCltId = result.data.id;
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
        this.service.indCltId = this.indCltId
        this.selectedCareer = [];
        this.isHidden = false;
        // ngành nghề
        this.getCareers();
        // this.loadNodes();
        this.getStage()
        if (this.indCltId !== "") {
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
        this.indClusterDetail = null;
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
        this._industrialClusterDetailComponent.unHide();
    }
    //#endregion

    //#region industrial cluster detail
    openIndustrialClusterDetail(type: string) {
        if (!this.isShowIndCltDet) {
            if (type == 'CCN_MOI') {
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfNewIndClt.value
            }
            else if (type == 'CCN_CHINHTRANG') {
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfUpgIndClt.value
            }
            else if (type == 'CCN_MORONG') {
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.actionFormGroup.controls.numOfNewIndCltExp.value
            }
            else { }
            this.industrialClusterCode = this.indClusterDetail.code;
            this._industrialClusterDetailComponent.industrialClusterCode = this.industrialClusterCode;
            this._industrialClusterDetailComponent.typeIndClt = type;
            this._industrialClusterDetailComponent.open();
            this.isShowIndCltDet = !this.isShowIndCltDet;
        }
        else this._industrialClusterDetailComponent.close();
    }

    closeIndustrialClusterDetail() {
        this.isShowIndCltDet = false;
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

    // NGÀNH NGHỀ KINH DOANH
    getCareers() {
        try {
            this.service.getCareers('name', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.careers = result.data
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
        this._targetPlanningComponent.planId = this.indClusterDetail.id;
        this._targetPlanningComponent.classCode = "ITPIndustrialClusterDetail";
        this._targetPlanningComponent.open();
    }

    openDiaryPlanning() {
        this._diaryPlanningComponent.planId = this.indClusterDetail.id;
        this._diaryPlanningComponent.classCode = "ITPIndustrialClusterDetail";
        this._diaryPlanningComponent.open();
    }

    loadTarget() {
        try {
            this.targetPlanningService.getListByPlan(this.indClusterDetail.id, "ITPIndustrialClusterDetail").subscribe(rs => {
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
            this.diaryPlanningService.getListByPlan(this.indClusterDetail.id, "ITPIndustrialClusterDetail").subscribe(rs => {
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

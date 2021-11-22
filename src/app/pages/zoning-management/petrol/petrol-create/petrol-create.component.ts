import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { PetrolDetailComponent } from '../petrol-detail/petrol-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';
import { TreeNode } from 'primeng/api';
import { PetrolService } from '../../shared/services/petrol.service';
import { PetrolModel } from '../../shared/models/petrol.model';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { TargetPlanningComponent } from '../../widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from '../../widgets/diary-planning/diary-planning.component';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
    selector: 'petrol-create',
    templateUrl: './petrol-create.component.html',
    styleUrls: ['./petrol-create.component.scss']
})
export class PetrolCreateComponent implements OnInit {

    /********************************
      **Component hiển thị danh sách, thêm, sửa thông tin quy hoạch cụm công nghiệp**
      ********************************/
    @ViewChild(FileUploadComponent) uploadFileModal;
    @ViewChild(PetrolDetailComponent) _petrolDetail;
    @ViewChild(TargetPlanningComponent) _targetPlanningComponent;
    @ViewChild(DiaryPlanningComponent) _diaryPlanningComponent;

    @Input() petrolId: string;
    @Input() passStageCode: string;
    @Input() modeView: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndCltCre = new EventEmitter<object>();

    //#region variable constant
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    petrolDetail: PetrolModel;
    isHidden: boolean = true;
    isShowDet: boolean = false;
    petrolCode: string = "";
    typePetrol: string = "";

    liststageCodes: StageModel[] = []
    isDisabledButton: boolean = false

    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    treeNodes: TreeNode[] = [];
    selectedNode: TreeNode;
    listEconomicNames = []
    listEconomicCodes = []
    //#endregion

    // Target && Diary
    numberOfTarget: string;
    diary: string;

    constructor(public service: PetrolService
        , public targetPlanningService: TargetPlanningService
        , public diaryPlanningService: DiaryPlanningService

        , public toast: ToastrService
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService
        , private stageService: StageService, private authService: AuthService) {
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

    get outOfRanProDis() {
        return this.actionFormGroup.get('outOfRanProDis');
    }

    get pointViewObsDis() {
        return this.actionFormGroup.get('pointViewObsDis');
    }

    get crowPlaDis() {
        return this.actionFormGroup.get('crowPlaDis');
    }

    get famPlaDis() {
        return this.actionFormGroup.get('famPlaDis');
    }

    get disBet2Store() {
        return this.actionFormGroup.get('disBet2Store');
    }

    get roofHeight() {
        return this.actionFormGroup.get('roofHeight');
    }

    get numOfNewStore() {
        return this.actionFormGroup.get('numOfNewStore');
    }

    get numOfNewStorage() {
        return this.actionFormGroup.get('numOfNewStorage');
    }

    get totalNewStorageCap() {
        return this.actionFormGroup.get('totalNewStorageCap');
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
            this.service.getDetail(this.petrolId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.petrolDetail = result.data;

                    this.actionFormGroup.setValue({
                        id: this.petrolDetail.id,
                        code: this.petrolDetail.code,
                        stageCode: this.petrolDetail.stageCode,
                        attachedFile: this.petrolDetail.attachedFile == null ? '' : this.petrolDetail.attachedFile,
                        outOfRanProDis: this.petrolDetail.outOfRanProDis,
                        pointViewObsDis: this.petrolDetail.pointViewObsDis,
                        crowPlaDis: this.petrolDetail.crowPlaDis,
                        famPlaDis: this.petrolDetail.famPlaDis,
                        disBet2Store: this.petrolDetail.disBet2Store,
                        roofHeight: this.petrolDetail.roofHeight,
                        numOfNewStore: this.petrolDetail.numOfNewStore,
                        numOfNewStorage: this.petrolDetail.numOfNewStorage,
                        totalNewStorageCap: this.petrolDetail.totalNewStorageCap,
                        isActive: this.petrolDetail.isActive == '1' ? true : false,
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
            outOfRanProDis: new FormControl('', [Validator.FloatValidator]),
            pointViewObsDis: new FormControl('', [Validator.FloatValidator]),
            crowPlaDis: new FormControl('', [Validator.FloatValidator]),
            famPlaDis: new FormControl('', [Validator.FloatValidator]),
            disBet2Store: new FormControl('', [Validator.FloatValidator]),
            roofHeight: new FormControl('', [Validator.FloatValidator]),
            numOfNewStore: new FormControl('0', [Validator.IntegerValidator]),
            numOfNewStorage: new FormControl('0', [Validator.IntegerValidator]),
            totalNewStorageCap: new FormControl('', [Validator.IntegerValidator]),
            isActive: new FormControl(defautlActive),
        });
    }

    back() {
        this.close();
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as PetrolModel;
        if (data) this.trimAndRemoveDoubleSpace(data);
        const reqObjectData = {
            id: data.id ? data.id : null,
            code: data.code,
            stageCode: data.stageCode,
            attachedFile: data.attachedFile ? data.attachedFile : null,
            outOfRanProDis: data.outOfRanProDis ? data.outOfRanProDis.toString() : null,
            pointViewObsDis: data.pointViewObsDis ? data.pointViewObsDis.toString() : null,
            crowPlaDis: data.crowPlaDis ? data.crowPlaDis.toString() : null,
            famPlaDis: data.famPlaDis ? data.famPlaDis.toString() : null,
            disBet2Store: data.disBet2Store ? data.disBet2Store.toString() : null,
            roofHeight: data.roofHeight ? data.roofHeight.toString() : null,
            numOfNewStore: data.numOfNewStore ? data.numOfNewStore.toString() : null,
            numOfNewStorage: data.numOfNewStorage ? data.numOfNewStorage.toString() : null,
            totalNewStorageCap: data.totalNewStorageCap ? data.totalNewStorageCap.toString() : null,
            isActive: data.isActive ? '1' : '0',
        }
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.petrolId = result.data.id;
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
        this.isHidden = false;

        // ngành nghề
        this.getStage()
        if (this.petrolId !== "") {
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
        this.petrolDetail = null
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
        this._petrolDetail.unHide();
    }
    //#endregion

    //#region industrial cluster detail
    openIndustrialClusterDetail(type: string) {
        if (!this.isShowDet) {
            if (type == 'PETROL_CUAHANGMOI') {
                this._petrolDetail.numOfPetrolDetail = this.actionFormGroup.controls.numOfNewStore.value
            }
            else if (type == 'PETROL_KHOMOI') {
                this._petrolDetail.numOfPetrolDetail = this.actionFormGroup.controls.numOfNewStorage.value
            }

            this.petrolCode = this.petrolDetail.code;
            this._petrolDetail.petrolCode = this.petrolCode;
            this._petrolDetail.typePetrol = type;
            this._petrolDetail.open();
            this.isShowDet = !this.isShowDet;
        }
        else this._petrolDetail.close();
    }

    closePetrolDetail() {
        this.isShowDet = false;
        this.loadData();
    }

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
            // window.location.href = this.actionFormGroup.controls.attachedFile.value
            window.open(this.actionFormGroup.controls.attachedFile.value);
        }
    }


    openTargetPlanning() {
        this._targetPlanningComponent.planId = this.petrolDetail.id;
        this._targetPlanningComponent.classCode = "ITPPetrolDetail";
        this._targetPlanningComponent.open();
    }

    openDiaryPlanning() {
        this._diaryPlanningComponent.planId = this.petrolDetail.id;
        this._diaryPlanningComponent.classCode = "ITPPetrolDetail";
        this._diaryPlanningComponent.open();
    }

    loadTarget() {
        try {
            this.targetPlanningService.getListByPlan(this.petrolDetail.id, "ITPPetrolDetail").subscribe(rs => {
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
            this.diaryPlanningService.getListByPlan(this.petrolDetail.id, "ITPPetrolDetail").subscribe(rs => {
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

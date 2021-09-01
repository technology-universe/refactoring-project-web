import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { IndustrialClustersService } from '../../shared/services/industrial-clusters.service';
import { IndustrialClustersModel } from '../../shared/models/industrial-clusters.model';
//import { formatDate } from '@angular/common';
import { MarketDetailComponent } from '../market-detail/market-detail.component';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '../../shared/services/stage.service';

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
    @Input() indCltCode: string;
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
    marketCode: string = "";
    typeIndClt: string = "";

    liststageCodes: StageModel[] = []
    isDisabledButton: boolean = false

    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    listEconomicNames = []
    listEconomicCodes = []
    //#endregion

    constructor(public service: IndustrialClustersService, public toast: ToastrService, 
                public activatedRoute: ActivatedRoute, public translate: TranslateService,
                private stageService: StageService) {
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

    get numEstablised() {
        return this.actionFormGroup.get('numEstablised');
    }
    
    get numCancel() {
        return this.actionFormGroup.get('numCancel')
    }

    get numUpgraded() {
        return this.actionFormGroup.get('numUpgraded')
    }

    get numDissolution() {
        return this.actionFormGroup.get('numDissolution')
    }

    get requiredArea() {
        return this.actionFormGroup.get('requiredArea')
    }

    get costPlaning() {
        return this.actionFormGroup.get('costPlaning')
    }

    get totalPlanning() {
        return this.actionFormGroup.get('totalPlanning')
    }

    get isActive() {
        return this.actionFormGroup.get('isActive')
    }

    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }
    //#endregion

    //#region load data & crud data
    loadData() {
        // try {
        //     this.service.getDetail(this.indCltCode).subscribe(rs => {
        //         let result = rs as ApiReturnModel;
        //         if (result.code == 0) {
        //             this.indClusterDetail = result.data;

        //             let listEco = this.indClusterDetail['economicSectors']
        //             let eco = ''
        //             if (listEco.length > 0) {
        //                 for (let i = 0; i < listEco.length; i++) {
        //                     if (i == listEco.length - 1) {
        //                         eco = eco + listEco[i]['name']
        //                     }
        //                     else {
        //                         eco = eco + listEco[i]['name'] + ','
        //                     }
        //                 }
        //             }

        //             this.actionFormGroup.setValue({
        //                 'id': this.indClusterDetail.id,
        //                 'code': this.indClusterDetail.code,
        //                 'stageCode': this.indClusterDetail.stageCode,
        //                 'attachedFile': this.indClusterDetail.attachedFile,
        //                 'numEstablised': this.indClusterDetail.numEstablised,
        //                 'accOfIndClt': this.indClusterDetail.accOfIndClt,
        //                 'accOfIndCltLandArea': this.indClusterDetail.accOfIndCltLandArea,
        //                 'fillRate': this.indClusterDetail.fillRate,
        //                 // 'priIndustry': this.indClusterDetail.priIndustry,
        //                 'requiredArea': this.indClusterDetail.requiredArea,
        //                 'numCancel': this.indClusterDetail.numCancel,
        //                 'numUpgraded': this.indClusterDetail.numUpgraded,
        //                 'numDissolution': this.indClusterDetail.numDissolution,
        //                 'siteCpstCost': this.indClusterDetail.siteCpstCost,
        //                 'costPlaning': this.indClusterDetail.costPlaning,
        //                 'totalPlanning': this.indClusterDetail.totalPlanning,
        //                 'upgIndCltCost': this.indClusterDetail.upgIndCltCost,
        //                 'isActive': this.indClusterDetail.isActive == '1' ? true : false,
        //                 'createdAt': this.indClusterDetail.createdAt,
        //                 'updatedAt': this.indClusterDetail.updatedAt,
        //                 economicSectors: this.indClusterDetail['economicSectors'].length != 0 ? eco : null,
        //             });

        //         } else {
        //             this.toast.error(result.message);
        //         }
        //     }, error => {
        //         this.toast.error(error.statusText);
        //     })
        // } catch (error) {
        //     this.toast.error(error.statusText);
        // }
    }

    initFormGroup() {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            stageCode: new FormControl('', [Validators.required]),
            attachedFile: new FormControl('', [Validator.FloatValidator]),
            numEstablised: new FormControl('', [Validator.IntegerValidator]),
            numDissolution: new FormControl('', [Validator.IntegerValidator]),
            numUpgraded: new FormControl('', [Validator.IntegerValidator]),
            numCancel: new FormControl('', [Validator.IntegerValidator]),
            requiredArea: new FormControl('', [Validator.FloatValidator]),
            costPlaning: new FormControl('', [Validator.FloatValidator]),
            totalPlanning: new FormControl('', [Validator.IntegerValidator]),
            isActive: new FormControl('', [Validators.required]),
        });
    }

    back() {
        this.close()
    }

    submit() {
        // const form = this.actionFormGroup.value;
        // let data = form as IndustrialClustersModel;

        // let ecoValue = []
        // this.listEconomicCodes.forEach(element => {
        //     ecoValue.push({
        //         'code': element
        //     })
        // });

        // const reqObjectData = {
        //     'id': data.id ? data.id : null,
        //     'code': data.code,
        //     'stageCode': data.stageCode,
        //     'attachedFile': data.attachedFile ? data.attachedFile : null,
        //     'numEstablised': data.numEstablised ? data.numEstablised : null,
        //     'accOfIndClt': data.accOfIndClt ? data.accOfIndClt : null,
        //     'accOfIndCltLandArea': data.accOfIndCltLandArea ? data.accOfIndCltLandArea : null,
        //     'fillRate': data.fillRate ? data.fillRate : null,
        //     'priIndustry': data.priIndustry ? data.priIndustry : null,
        //     'requiredArea': data.requiredArea ? data.requiredArea : null,
        //     'numCancel': data.numCancel ? data.numCancel : null,
        //     'numUpgraded': data.numUpgraded ? data.numUpgraded : null,
        //     'numDissolution': data.numDissolution ? data.numDissolution : null,
        //     'siteCpstCost': data.siteCpstCost ? data.siteCpstCost : null,
        //     'costPlaning': data.costPlaning ? data.costPlaning : null,
        //     'totalPlanning': data.totalPlanning ? data.totalPlanning : null,
        //     'upgIndCltCost': data.upgIndCltCost ? data.upgIndCltCost : null,
        //     "isActive": data.isActive ? "1" : "0",
        //     'createdAt': data.createdAt ? data.createdAt : null,
        //     'updatedAt': data.updatedAt ? data.updatedAt : null,
        // }
        // if (data.id.toString() === '') {
        //     // Tạo mới
        //     try {
        //         this.service.create(reqObjectData).subscribe(rs => {
        //             let result = rs as ApiReturnModel;
        //             if (result.code == 0) {
        //                 this.toast.success(this.translate.instant("create-success"));
        //                 this.close()
        //             } else {
        //                 this.toast.error(result.message);
        //             }
        //         }, error => {
        //             this.toast.error(error.statusText);
        //         })
        //     } catch (error) {
        //         this.toast.error(error.statusText);
        //     }
        // } else {
        //     // Cập nhật
        //     try {
        //         this.service.update(reqObjectData).subscribe(rs => {
        //             let result = rs as ApiReturnModel;
        //             if (result.code == 0) {
        //                 this.toast.success(this.translate.instant("update-success"));

        //                 this.close()
        //             } else {
        //                 this.toast.error(result.message);
        //             }
        //         }, error => {
        //             this.toast.error(error.statusText);
        //         })
        //     } catch (error) {
        //         this.toast.error(error.statusText);
        //     }
        // }
    }
    //#endregion

    //#region event emitter
    open() {
        this.isHidden = false;
        this.initFormGroup();
        this.getStage()
        if (this.indCltCode !== "") {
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
        this.indClusterDetail = null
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
    openMarketDetail(type: string) {
        if (!this.isShowIndCltDet) {
            // this.marketCode = this.indClusterDetail.code;
            // this._marketDetailComponent.marketCode = this.marketCode;
            // this._marketDetailComponent.typeIndClt = type;
            this._marketDetailComponent.open();
            this.isShowIndCltDet = !this.isShowIndCltDet;
        }
        else this._marketDetailComponent.close();
    }

    closeMarketDetail() {
        this.isShowIndCltDet = false;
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
                if (result.code == 0){
                    this.liststageCodes = result.data
                }
                else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }
}

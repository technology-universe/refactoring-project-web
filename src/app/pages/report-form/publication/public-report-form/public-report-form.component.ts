import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { MainService } from '@app/core/services/main/main.service';
import { ExtendedManagementService } from '@app/pages/maps/extended/shared/services/extended-management.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerListModel } from '@app/shared/models/layerlist.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { EnterpriseModalComponent } from '../../reused/enterprise-modal/enterprise-modal.component';
import { ReportManagementService } from '../../shared/services/report-management.service';

@Component({
    selector: 'app-public-report-form',
    templateUrl: './public-report-form.component.html',
    styleUrls: ['./public-report-form.component.scss']
})
export class PublicReportFormComponent implements OnInit {
    @ViewChild(EnterpriseModalComponent) _enterpriseModal: EnterpriseModalComponent;

    objClassList: any[] = [];
    selectionDataLayer: LayerListModel = new LayerListModel;
    selectionEnterprise: any = {};
    listEnterprises: any = [];
    selectboxTitle: string = "search-widget-selectbox_title";

    @ViewChild("selectboxEnterpriseId") _selectboxEnterprise;

    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    objFields: ObjectFieldModel[] = [];
    _returnData: object = {};
    _notShowingEditorFields: string[] = ["id", "code", "name", "wordtemplateurl", "exceltemplateurl", "status", "statusupdat", "createdat", "updatedat"];
    dataId: string = "";
    showingData: any;

    code: string = "ESRReportTemplate";
    subCode: string = "";
    isCreatePage: boolean;

    constructor(
        private basicService: BasicService,
        private mainService: MainService,
        private activatedRoute: ActivatedRoute,
        private authService: AuthService,
        private toast: ToastrService,
        public reportManagementService: ReportManagementService
    ) {
        this.activatedRoute.params.subscribe((params) => {
            this.dataId = params.id;
        });
    }

    ngOnInit(): void {
        if (this.dataId) {
            this.isCreatePage = false;
        } else {
            this.isCreatePage = true;
        }
        this.loadObjFields();
    }

    loadObjFields() {
        this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.objFields = result.data;
                    if (this.isCreatePage) {
                        this.showingData = null;
                        this.filterNotInputFields();
                    } else {
                        this.loadData(this.dataId);
                    }
                } else {
                    if (!this.authService.checkInvalidResponse(result))
                        this.toast.error(result.message);
                }
            },
            (error) => {
                this.toast.error(error.message);
            }
        );
    }

    loadData(id: string) {
        this.reportManagementService.getReportTemplateById(id).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.showingData = result.data;
                    this.filterNotInputFields();
                } else {
                    if (!this.authService.checkInvalidResponse(result))
                        this.toast.error(result.message);
                }
            },
            (error) => {
                this.toast.error(error.message);
            }
        );
    }

    openEnterpriseModal() {
        console.log("openEnterpriseModal");
        this._enterpriseModal.open("")
    }

    //#region Auto Form
    renderNameByCode(code: string) {
        let objField = new ObjectFieldModel;
        for (let field of this.objFields) {
            if (field.code === code) {
                objField = field;
                break;
            }
        }
        if (objField.name) return objField.name;
        else return code;
    }

    onFormChange($event) {
        this._returnData = $event;
    }

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(
            this.showingData,
            this.isCreatePage,
            this.objFields,
            this._notShowingEditorFields,
            true
        );
        console.log("_returnData", this._returnData);
    }
    //#endregion

    // loadObjClassData() {
    //     this.layerListService.getList("").subscribe(rs => {
    //         let result = rs as ApiReturnModel;
    //         if (result.code == 0) {
    //             this.objClassList = result.data;
    //         } else {
    //             if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //         }
    //     }, error => {
    //         this.toast.error(error.message);
    //     })
    // }

    submit() {
        // /ESRReportTemplate/{id}
    }

    // onSelectDataLayer($event) {
    //     this.selectionDataLayer = $event.data;
    //     this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode);
    // }

    // refreshEnterpriseDisplay() {
    //     this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode);
    // }

    // getListEnterprises(layerCode: string, layerSubCode: string) {
    //     this.extMgntService.getListBaseEnt(layerCode, layerSubCode).subscribe(rs => {
    //         let result = rs as ApiReturnModel;
    //         if (result.code == 0) {
    //             this.listEnterprises = result.data;
    //             this._selectboxEnterprise.dropdownData = this.listEnterprises;

    //             console.log(this.listEnterprises);
    //         } else {
    //             if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //         }
    //     }, error => {
    //         this.toast.error(error.message);
    //     })
    // }

    back() {
        this.basicService.backToPreviousPage(`report-form/publication`);
    }
}

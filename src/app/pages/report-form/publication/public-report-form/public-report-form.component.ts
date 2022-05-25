import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ExtendedManagementService } from '@app/pages/maps/extended/shared/services/extended-management.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerListModel } from '@app/shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-public-report-form',
    templateUrl: './public-report-form.component.html',
    styleUrls: ['./public-report-form.component.scss']
})
export class PublicReportFormComponent implements OnInit {
    objClassList: any[] = [];
    selectionDataLayer: LayerListModel = new LayerListModel;
    selectionEnterprise: any = {};
    listEnterprises: any = [];
    selectboxTitle: string = "search-widget-selectbox_title";
    @ViewChild("selectboxEnterpriseId") _selectboxEnterprise;

    constructor(
        private basicService: BasicService,
        private extMgntService: ExtendedManagementService,
        private layerListService: LayerListService,
        private authService: AuthService,
        private toast: ToastrService
    ) { }

    ngOnInit(): void {
        this.loadObjClassData();
    }

    loadObjClassData() {


        this.layerListService.getList("").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.objClassList = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    onSelectDataLayer($event) {
        this.selectionDataLayer = $event.data;
        this.refreshEnterpriseDisplay();
    }

    refreshEnterpriseDisplay() {
        // this._selectboxEnterprise.refresh();
        this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode);
    }

    getListEnterprises(layerCode: string, layerSubCode: string) {
        this.extMgntService.getListBaseEnt(layerCode, layerSubCode).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listEnterprises = result.data;
                this._selectboxEnterprise.dropdownData = this.listEnterprises;

                console.log(this.listEnterprises);
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    back() {
        this.basicService.backToPreviousPage(`report-form/publication`);
    }
}

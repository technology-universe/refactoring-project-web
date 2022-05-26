import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ReportManagementService } from '../../shared/services/report-management.service';
import { ExtendedFormComponent } from './extended-form/extended-form.component';

@Component({
    selector: 'app-provide-report',
    templateUrl: './provide-report.component.html',
    styleUrls: ['./provide-report.component.scss']
})
export class ProvideReportComponent implements OnInit {

    businessCode: string;
    isSelectedEnterprise : boolean;
    @ViewChild(ExtendedFormComponent) _formComponent: ExtendedFormComponent;

    constructor(
        public authService: AuthService,
        private basicService: BasicService,
        public toast: ToastrService,
        private reportManagementService: ReportManagementService,
    ) { }

    ngOnInit(): void {
        this.isSelectedEnterprise = true;
        console.log(this.isDisabled());
    }

    back() {
        this.basicService.backToPreviousPage(`report-form/publication`);
    }

    isDisabled() {
        if (this.businessCode) {
            return false;
        }
        return true;
    }

    getdataObj() {



        // alert("ahihi");
        // this.businessCode = '3702485696';

        this.reportManagementService.getEnterpriseByBussinessCode(this.businessCode)
            .subscribe(
                (rs) => {

                    let result = rs as ApiReturnModel;
                    console.log(result);
                    if (result.code == 0) {
                        let data = result.data;
                        console.log(data);
                        this.isSelectedEnterprise = false;
                        this._formComponent.setData(data);
                        // if (data.content) {
                        //     this.listProcesses = data.content;
                        // }
                        // this.totalProcesses = data.totalElements;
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

}

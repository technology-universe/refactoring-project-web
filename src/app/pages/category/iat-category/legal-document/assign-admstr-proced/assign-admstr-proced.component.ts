import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { TreeService } from '@app/core/services/tree/tree.service';
import { AdmstrProcedService } from '@app/pages/category/shared/services/admstr-proced.service';
import { AdmstrProcedModel } from '@app/pages/category/shared/models/admstr-proced.model';
import { LegalDocService } from '@app/pages/category/shared/services/legal-doc.service';
import { LegalDocModel } from '@app/pages/category/shared/models/legal-doc.model';

@Component({
    selector: 'app-assign-admstr-proced',
    templateUrl: './assign-admstr-proced.component.html',
    styleUrls: ['./assign-admstr-proced.component.scss']
})
export class AssignAdmstrProcedComponent implements OnInit {

    // sort
    sortBy: string = "name";
    sortOrder: string = "asc";
    //search
    searchKey: string = ""

    listLegalDocAdmstrProced: any[] = [];
    listAdmstrProced: AdmstrProcedModel[] = []
    legalDocId: string
    admstrProcedSectorId: string;
    legalDocDetail: LegalDocModel

    constructor(private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute,
        public toast: ToastrService, public basicService: BasicService, public translate: TranslateService,
        private admstrProcedSvc: AdmstrProcedService, private legaDocSvc: LegalDocService) {
            this.activatedRoute.params.subscribe(params => {
                this.legalDocId = params.id;
            })
    }

    async ngOnInit(): Promise<void>{
        await this.loadLegalDocById()
        this.loadAdmstrProced(this.admstrProcedSectorId)
        this.loadLegalDocAdmstrProced(this.legalDocId)
    }

    back() {
        this.routerService.navigate(['category/industry-and-trade/22/'], { queryParams: {} });
    }

    async loadLegalDocById() {
        try {
            await this.legaDocSvc.read(this.legalDocId).toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.legalDocDetail = result.data;
                    this.admstrProcedSectorId = this.legalDocDetail.admstrProcedSector.id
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

    // danh sách gán
    loadLegalDocAdmstrProced(legalDocId: string) {
        try {
            this.legaDocSvc.assign_list(legalDocId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listLegalDocAdmstrProced = result.data;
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

    loadAdmstrProced(admstrProcedSector: string) {
        try {
            this.admstrProcedSvc.getAdmstrProcedByAdmstrProcedSector(admstrProcedSector, this.sortBy, this.sortOrder, this.searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listAdmstrProced = result.data;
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

    async assign_delete(id: any) {
        try {
            await this.legaDocSvc.assign_delete(id).toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('category-legal-document-assign-update-success'));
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

    async assign_deleteAll(legalDocId: any) {
        try {
            await this.legaDocSvc.assign_deleteAll(legalDocId).toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('category-legal-document-assign-update-success'));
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

    async assign_create(data: any) {
        try {
            await this.legaDocSvc.assign_create(data).toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('category-legal-document-assign-update-success'));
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

    async onCheck(event: any, item: any) {
        if (event.target.checked == true) {
            // create
            let data = {
                legalDoc: {
                    id: this.legalDocId
                },
                admstrProced: {
                    id: item.id
                }
            }
            await this.assign_create(data);
            this.loadLegalDocAdmstrProced(this.legalDocId);
        }
        else {
            // delete
            let assignId = this.listLegalDocAdmstrProced.filter(s => s.admstrProced.id == item.id)[0].id
            await this.assign_delete(assignId)
            this.loadLegalDocAdmstrProced(this.legalDocId);
        }
    }

    async onCheckAll(event) {
        var checkboxes = document.getElementsByTagName('input');
        if (event.target.checked) {
            for (var i = 0; i < checkboxes.length; i++) {
                if (checkboxes[i].type == 'checkbox') {
                    checkboxes[i].checked = true;
                }
            }
            if (this.listLegalDocAdmstrProced.length > 0) {
                await this.assign_deleteAll(this.legalDocId)
            }
            for (let i = 0; i < this.listAdmstrProced.length; i++) {
                let data = {
                    legalDoc: {
                        id: this.legalDocId
                    },
                    admstrProced: {
                        id: this.listAdmstrProced[i].id
                    }
                }
                await this.assign_create(data)
                this.loadLegalDocAdmstrProced(this.legalDocId);
            }
        } else {
            for (var i = 0; i < checkboxes.length; i++) {
                if (checkboxes[i].type == 'checkbox') {
                    checkboxes[i].checked = false;
                }
            }
            await this.assign_deleteAll(this.legalDocId)
            this.loadLegalDocAdmstrProced(this.legalDocId);
        }
    }

    assign_checkbox(id: string) {
        let check = false
        if (this.listLegalDocAdmstrProced.length == 0) return false;
        else {
            for (let item of this.listLegalDocAdmstrProced) {
                if (item.admstrProced.id == id) {
                    check = true;
                }
            }
        }
        return check;
    }

    assign_checkboxAll() {
        let check = false
        if (this.listLegalDocAdmstrProced.length == this.listAdmstrProced.length) {
            check = true
        }
        else {
            check = false
        }
        return check
    }
}

import { Component, OnInit } from "@angular/core";
import { Location } from "@angular/common";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { ApiReturnModel } from "@shared/models/global.model";
import { AdmstrProcedModel, ProcStepModel } from "../../shared/models/bp.model";
import { BPService } from "../../shared/services/bp.service";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { BasicService } from "@core/services/basic/basic.service";
import { Subscription } from "rxjs";

@Component({
    selector: "app-detail",
    templateUrl: "./detail.component.html",
    styleUrls: ["./detail.component.scss"],
})
export class DetailComponent implements OnInit {
    selectedProcess: AdmstrProcedModel = new AdmstrProcedModel();
    selectedProcessId: string = "";
    link: any;
    data: any;
    listProcSteps: ProcStepModel[] = [];
    isShowLoading: boolean = false;
    history: string[] = [];
    historyEvt: Subscription;

    constructor(
        public authService: AuthService,
        private bpService: BPService,
        public toast: ToastrService,
        public translate: TranslateService,
        private routerService: Router,
        public activatedRoute: ActivatedRoute,
        public basicService: BasicService,
        private location: Location
    ) {
        this.activatedRoute.params.subscribe((params) => {
            this.selectedProcessId = params.id;
        });
        this.historyEvt = this.routerService.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
                this.history.push(event.urlAfterRedirects);
            }
        });
    }

    ngOnInit(): void {
        this.getProcessById(this.selectedProcessId);
    }

    ngOnDestroy(): void {
        this.historyEvt.unsubscribe();
    }

    getProcessById(id: string) {
        this.bpService.readAdmstrProced(id).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.selectedProcess = result.data as AdmstrProcedModel;
                    this.getProcStep(this.selectedProcess);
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

    getProcStep(proc: AdmstrProcedModel) {
        this.bpService
            .listProcSteps(proc.admstrProcedSectorId, proc.id, "")
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.listProcSteps = result.data as ProcStepModel[];
                        this.getProcStepDocumentLinkID(this.selectedProcess);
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

    back() {
        if (this.history.length > 0) {
            this.location.back();
        } else {
            this.routerService.navigate(["major-handling/process-management"], {
                queryParams: {},
            });
        }
    }
    getProcStepDocumentLinkID(proc: AdmstrProcedModel) {
        this.bpService
            .getProcStepLinkByID(proc.id, proc.admstrProcedSectorId)
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.link = result.data;
                        this.data = {
                            node: this.listProcSteps,
                            link: this.link,
                        };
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

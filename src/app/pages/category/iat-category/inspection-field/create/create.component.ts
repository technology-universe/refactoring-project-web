import { Component, OnInit, ViewChild } from "@angular/core";
import { InsTradeTargetService } from "../../../shared/services/ins-trade-target.service";
import { InsTradeTargetModel } from "../../../shared/models/ins-trade-target.model";
import { NavigationEnd, Router, ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { ToastrService } from "ngx-toastr";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { TranslateService } from "@ngx-translate/core";
import { AuthService } from "@app/core/services/auth/auth.service";
import { Basic } from "@app/core/lib/basic";
import { BasicService } from "@app/core/services/basic/basic.service";
import { PlanService } from "@app/pages/inspection-v2/shared/services/plan.service";
@Component({
    selector: "app-create",
    templateUrl: "./create.component.html",
    styleUrls: ["./create.component.scss"],
})
export class CreateComponent implements OnInit {
    inspectionFieldId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    inspectionFieldDetail: any;

    constructor(
        public authService: AuthService,
        public _planService: PlanService,
        public toast: ToastrService,
        private routerService: Router,
        public activatedRoute: ActivatedRoute,
        public translate: TranslateService,
        public basicService: BasicService,
    ) {
        this.activatedRoute.params.subscribe((params) => {
            this.inspectionFieldId = params.id;
        });
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                this.activeUrl = val.url;
                if (this.activeUrl.includes("/create"))
                    this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        });
    }

    ngOnInit(): void {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(""),
            code: new FormControl("", [Validators.required]),
            name: new FormControl("", [Validators.required]),
        });
        this.checkUrl();
        if (!this.isCreatePage && this.inspectionFieldId) {
            this.loadData();
        }
    }

    get id() {
        return this.actionFormGroup.get("id");
    }

    get code() {
        return this.actionFormGroup.get("name");
    }

    get name() {
        return this.actionFormGroup.get("name");
    }

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        this._planService.getDetailInspectionFieldV2(this.inspectionFieldId).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.inspectionFieldDetail = result.data;

                    this.actionFormGroup.setValue({
                        id: this.inspectionFieldDetail.id,
                        code: this.inspectionFieldDetail.code,
                        name: this.inspectionFieldDetail.name
                    })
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
        this.basicService.backToPreviousPage(`category/industry-and-trade/29`);
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as InsTradeTargetModel;
        data.code = Basic.trimAndRemoveDoubleSpace(data.code);
        data.name = Basic.trimAndRemoveDoubleSpace(data.name);

        if (data.id.toString() === "") {
            // Tạo mới
            const reqObjectData = {
                code: data.code,
                name: data.name,
            };

            this._planService.createInspectionFieldV2(reqObjectData).subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(
                            this.translate.instant("create-success")
                        );
                        this.back();
                    } else {
                        if (!this.authService.checkInvalidResponse(result))
                            this.toast.error(result.message);
                    }
                },
                (error) => {
                    this.toast.error(error.message);
                }
            );
        } else {
            // Cập nhật
            this._planService.updateInspectionFieldV2(data.id, data).subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(
                            this.translate.instant("update-success")
                        );
                        this.back();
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
}

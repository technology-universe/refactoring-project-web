import {
    Component,
    OnInit,
    Input,
    Output,
    EventEmitter,
    ViewChild,
} from "@angular/core";
import {
    NgbModal,
    ModalDismissReasons,
    NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { LayerListService } from "@app/core/services/layerlist/layerlist.service";
import {
    LayerListModel,
} from "@app/shared/models/layerlist.model";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { Basic } from "@app/core/lib/basic";
import { PlanService } from "@app/pages/inspection-v2/shared/services/plan.service";
import { ItemSelectboxModel, SelectboxMultiChoiceFieldComponent } from "@app/pages/category/reused/selectbox-multi-choice-field/selectbox-multi-choice-field.component";

@Component({
    selector: "app-config-modal",
    templateUrl: "./config-modal.component.html",
    styleUrls: ["./config-modal.component.scss"],
})
export class ConfigModalComponent implements OnInit {
    @Output() onClick = new EventEmitter<object>();
    @ViewChild("confirmModal") modal: any;
    @ViewChild('selectboxMultiObj') _fieldObj: SelectboxMultiChoiceFieldComponent;

    inspectionFieldId: string;
    closeResult: string;
    modalReference: NgbModalRef;
    scrollbarConfig: PerfectScrollbarConfigInterface = {};

    // ObjClass
    searchObjId: any;
    searchObjKey: string = "";
    selectedObjClass: ItemSelectboxModel[] = [];
    listObjClass: LayerListModel[];

    inspectionFieldDetail: any

    selectboxMultiObjClasssIds: string = "";

    constructor(
        private _authService: AuthService,
        private modalService: NgbModal,
        private _toastService: ToastrService,
        private _translateService: TranslateService,
        private _layerService: LayerListService,
        private _planService: PlanService
    ) {}

    ngOnInit(): void {
        this.getListObjClass();
        if (!this.searchObjId) this.searchObjId = Basic.uuidGenerator();
        else this.searchObjId = this.searchObjId + Basic.uuidGenerator();
    }

    getListObjClass() {
        this._layerService.getList("").subscribe(
            (rs) => {
                const result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listObjClass = result.data as LayerListModel[];
                } else {
                    if (!this._authService.checkInvalidResponse(result))
                        this._toastService.error(result.message);
                }
            },
            (error) => {
                this._toastService.error(error.message);
            }
        );
    }

    submit() {
        // update
        this.inspectionFieldDetail.objClasses = this.selectedObjClass

        console.log(this.inspectionFieldDetail)
        this._planService
            .updateInspectionFieldV2(this.inspectionFieldId, this.inspectionFieldDetail)
            .subscribe(
                (rs) => {
                    const result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this._toastService.success(
                            this._translateService.instant(
                                "category-inspection-field-config-success"
                            )
                        );
                        this.close();
                        this.onClick.emit();
                    } else {
                        if (!this._authService.checkInvalidResponse(result))
                            this._toastService.error(result.message);
                    }
                },
                (error) => {
                    this._toastService.error(error.message);
                }
            );
    }

    open(id: string) {
        this.inspectionFieldId = id;
        this._getObjClassByInspectionField(id);
        this.modalReference = this.modalService.open(this.modal, {
            ariaLabelledBy: "modal-basic-title",
            size: "xl",
        });
        this.modalReference.result.then(
            (result) => {
                this.closeResult = `Closed with: ${result}`;
            },
            (reason) => {
                this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
            }
        );
    }

    private _getObjClassByInspectionField(id: string) {
        this.selectedObjClass = []
        this._planService.getDetailInspectionFieldV2(id).subscribe(
            (data) => {
                let result = data as ApiReturnModel;
                if (result.code == 0) {
                    this.inspectionFieldDetail = result.data
                    //objclass
                    let rs = result.data.objClasses
                    this.selectedObjClass = rs
                } else {
                    if (!this._authService.checkInvalidResponse(result))
                        this._toastService.error(result.message);
                }
            },
            (error) => {
                this._toastService.error(error.message);
            }
        );
    }

    private getDismissReason(reason: any): string {
        if (reason === ModalDismissReasons.ESC) {
            return "by pressing ESC";
        } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
            return "by clicking on a backdrop";
        } else {
            return `with: ${reason}`;
        }
    }

    close() {
        this.modalReference.close();
    }

    onSelect($event) {
        this.selectedObjClass = $event;
    }
}

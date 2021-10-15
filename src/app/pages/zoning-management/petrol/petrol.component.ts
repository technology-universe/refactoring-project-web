import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { PetrolCreateComponent } from './petrol-create/petrol-create.component';
import { StageModel } from '../shared/models/stage.model';
import { PetrolModel } from '../shared/models/petrol.model';
import { PetrolService } from '../shared/services/petrol.service';
import { DetailPetrolComponent } from './detail-petrol/detail-petrol.component';

@Component({
  selector: 'petrol',
  templateUrl: './petrol.component.html',
  styleUrls: ['./petrol.component.scss']
})
export class PetrolComponent implements OnInit {

  /********************************
    **Component hiển thị thông tin quy hoạch**
    ********************************/
    @ViewChild(PetrolCreateComponent) _petrolCreate;
    @ViewChild(DetailPetrolComponent) _detailComponent;
    @ViewChild(ConfirmModalComponent) deleteModal;

    @Input() stageCodeValue: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationMain = new EventEmitter<object>();

    //#region variable constant
    listPetrol: PetrolModel[] = [];
    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    isHidden: boolean = true;

    isShowCreate: boolean = false;
    isShowDetail: boolean = false;
    actionFormGroup: FormGroup;

    title: string;
    subTitle: string;
    modalType: string;
    petrolId: string;
    modeView: string;

    liststageCodes: StageModel[] = []
    stage: string = ''
    passStageCode: string = ''
    //#endregion

    constructor(public toast: ToastrService,
        public translate: TranslateService, public stageService: StageService,
        private petrolService: PetrolService, public activatedRoute: ActivatedRoute) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : '';
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    ngOnInit(): void {
    }

    searchData(sortBy: string, sortOrder: string, searchKey: string) {
        try {
            this.petrolService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listPetrol = result.data;
                    if (this.stage != ''){
                        this.listPetrol = this.listPetrol.filter(i => i.stageCode == this.stage)
                    }
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            });
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    }

    delete(id: string) {
        this.title = "zoning-management-petrol-confirmdelete_title";
        this.subTitle = "zoning-management-petrol-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this.deleteModal.close();
        try {
            this.petrolService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-petrol-delete-success'));
                    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    open() {
        this.isHidden = false;
        this.getStage()
        //
        this.stage = this.stageCodeValue
        //
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }

    back() {
        this.close();
    }

    choseLocation() {
        this.choseLocationMain.emit({
            widget: "petrol"
        });
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._detailComponent.unHide();
    }
    //#endregion

    //#region create industrial cluster
    openCreateComponent(modeView: string, id?: string) {
        if (!this.isShowCreate) {
            if (modeView === "create") {
                this.petrolId = "";
                this._petrolCreate.modeView = "create";
                this._petrolCreate.petrolId = this.petrolId;
            } else if (modeView === "edit") {
                this.petrolId = id;
                this._petrolCreate.modeView = "edit";
                this._petrolCreate.petrolId = this.petrolId;
            } else if (modeView === "view") {
                this.petrolId = "";
                this._petrolCreate.modeView = "view";
                this._petrolCreate.isHidden = this.petrolId;
            }
            this.passStageCode = this.stage
            this.petrolService.petrolId = id
            this._petrolCreate.passStageCode = this.passStageCode
            this._petrolCreate.open();
            this.isShowCreate = !this.isShowCreate;
        }
        else this._petrolCreate.close();
    }

    closeCreateComponent() {
        this.isShowCreate = false;
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    }

    getStage() {
        try {
            this.stageService.getList('name', 'desc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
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

    stageChange() {
        this.searchData(this.sortBy, this.sortOrder, this.searchKey)
    }

    openDetailComponent(id: string) {
        if (!this.isShowDetail) {
            this._detailComponent.petrolId = id
            this.petrolService.petrolId = id
            this._detailComponent.open() 
            this.isShowDetail = !this.isShowDetail;
        }
        else {
            this._detailComponent.close()
        }
    }

    closeDetailComponent() {
        this.isShowDetail = false
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    }
}

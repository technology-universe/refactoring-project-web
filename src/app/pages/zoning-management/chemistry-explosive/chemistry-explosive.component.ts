import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { ChemistryExplosiveCreateComponent } from './chemistry-explosive-create/chemistry-explosive-create.component';
import { StageModel } from '../shared/models/stage.model';
import { ChemistryExplosiveModel } from '../shared/models/chemistry-explosive.model';
import { ChemistryExplosiveService } from '../shared/services/chemistry-explosive.service';
import { DetailChemistryExplosiveComponent } from './detail-chemistry-explosive/detail-chemistry-explosive.component';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'chemistry-explosive',
  templateUrl: './chemistry-explosive.component.html',
  styleUrls: ['./chemistry-explosive.component.scss']
})
export class ChemistryExplosiveComponent implements OnInit {
  /*****************************************
    **Component hiển thị thông tin quy hoạch**
    ******************************************/
  @ViewChild(ChemistryExplosiveCreateComponent) _electricityEnergyCreate;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(DetailChemistryExplosiveComponent) _detailComponent;

  @Input() stageCodeValue: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationMain = new EventEmitter<object>();

  //#region variable constant
  listElectricityEnergy: ChemistryExplosiveModel[] = [];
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
  marketId: string;
  modeView: string;

  liststageCodes: StageModel[] = []
  stage: string = ''
  passStageCode: string = ''
  //#endregion

  constructor(public toast: ToastrService,
    public translate: TranslateService, public stageService: StageService,
    private service: ChemistryExplosiveService, public activatedRoute: ActivatedRoute, private authService: AuthService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sortOrder = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
  }

  //#region load data & crud data
  searchData(sortBy: string, sortOrder: string, searchKey: string) {
    try {
      this.service.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listElectricityEnergy = result.data;
          if (this.stage != '') {
            this.listElectricityEnergy = this.listElectricityEnergy.filter(i => i.stageCode == this.stage);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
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
    this.title = "zoning-management-chemistry-explosives-confirm-delete_title";
    this.subTitle = "zoning-management-chemistry-explosives-confirm_delete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.service.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-market-delete-success'));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey);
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
  //#endregion

  //#region event emitter
  open() {
    this.isHidden = false;
    this.getStage();
    //
    this.stage = this.stageCodeValue;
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
      widget: "chemistry-explosive"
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
        this.marketId = "";
        this._electricityEnergyCreate.modeView = "create";
        this._electricityEnergyCreate.marketId = this.marketId;
      } else if (modeView === "edit") {
        this.marketId = id;
        this._electricityEnergyCreate.modeView = "edit";
        this._electricityEnergyCreate.marketId = this.marketId;
      } else if (modeView === "view") {
        this.marketId = "";
        this._electricityEnergyCreate.modeView = "view";
        this._electricityEnergyCreate.isHidden = this.marketId;
      }
      this.passStageCode = this.stage
      this._electricityEnergyCreate.passStageCode = this.passStageCode
      this.service.elecEnergyId = id
      this._electricityEnergyCreate.open();
      this.isShowCreate = !this.isShowCreate;
    }
    else this._electricityEnergyCreate.close();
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

  stageChange() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey)
  }

  openDetailComponent(id: string) {
    if (!this.isShowDetail) {
      this._detailComponent.marketId = id;
      this.service.elecEnergyId = id;
      this._detailComponent.open();
      this.isShowDetail = !this.isShowDetail;
    }
    else {
      this._detailComponent.close();
    }
  }

  closeDetailComponent() {
    this.isShowDetail = false;
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
  }

}

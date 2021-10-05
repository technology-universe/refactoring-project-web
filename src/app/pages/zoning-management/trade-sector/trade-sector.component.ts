import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { TradeSectorModel } from '../shared/models/trade-sector.model';
import { TradeSectorService } from '@app/pages/zoning-management/shared/services/trade-sector.service';
import { TradeSectorCreateComponent } from './trade-sector-create/trade-sector-create.component';
import { StageModel } from '../shared/models/stage.model';
import { DetailTradeSectorComponent } from './detail-trade-sector/detail-trade-sector.component';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'trade-sector',
  templateUrl: './trade-sector.component.html',
  styleUrls: ['./trade-sector.component.scss']
})
export class TradeSectorComponent implements OnInit {

  /*****************************************
    **Component hiển thị thông tin quy hoạch**
    ******************************************/
  @ViewChild(TradeSectorCreateComponent) _tradeSectorCreate;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(DetailTradeSectorComponent) _detailComponent;

  @Input() stageCodeValue: string;
  @Output() onClose = new EventEmitter<object>();
  // @Output() choseLocationMain = new EventEmitter<object>();
  // @Output() choseLocationIndCltDet = new EventEmitter<object>();

  //#region variable
  listTradeSector: TradeSectorModel[] = [];
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = "";
  sortBy: string = 'code';
  sortOrder: string = 'asc';
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  isHidden: boolean = true
  isShowCreate: boolean = false;
  isShowDetail: boolean = false;
  title: string;
  subTitle: string;
  modalType: string;
  indCltId: string;
  modeView: string;
  liststageCodes: StageModel[] = []
  stage: string = ''
  passStageCode: string = ''
  //#endregion

  constructor(public toast: ToastrService,
    public translate: TranslateService, public stageService: StageService, private authService: AuthService,
    private tradeSectorService: TradeSectorService, public activatedRoute: ActivatedRoute) {
    // this.activatedRoute.queryParams.subscribe(data => {
    //     this.page = data.page ? parseInt(data.page) : 1;
    //     this.searchKey = data.searchKey ? data.searchKey : '';
    //     this.sortOrder = data.sort ? data.sort : "asc";
    //     this.sortBy = data.sortBy ? data.sortBy : "code";
    // })
  }

  ngOnInit(): void {
  }

  //#region load data & crud data
  searchData(sortBy: string, sortOrder: string, searchKey: string) {
    try {
      this.tradeSectorService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listTradeSector = result.data;
          if (this.stage != '') {
            this.listTradeSector = this.listTradeSector.filter(i => i.stageCode == this.stage)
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
    this.title = "zoning-management-ind-cluster-confirmdelete_title";
    this.subTitle = "zoning-management-ind-cluster-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.tradeSectorService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-ind-cluster-delete-success'));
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
      // this.choseLocationMain.emit({
      //     widget: "industrial-cluster"
      // });
      // this.isHidden = true;
  }

  unHide() {
    // tạm
    this.isHidden = false;
    this._tradeSectorCreate.unHide();
  }
  //#endregion

  //#region create industrial cluster
  openCreateComponent(modeView: string, id?: string) {
    if (!this.isShowCreate) {
        if (modeView === "create") {
            this.indCltId = "";
            this._tradeSectorCreate.modeView = "create";
            this._tradeSectorCreate.indCltId = this.indCltId;
        } else if (modeView === "edit") {
            this.indCltId = id;
            this._tradeSectorCreate.modeView = "edit";
            this._tradeSectorCreate.indCltId = this.indCltId;
        } else if (modeView === "view") {
            this.indCltId = id;
            this._tradeSectorCreate.modeView = "view";
            this._tradeSectorCreate.indCltId = this.indCltId;
        }
        this.passStageCode = this.stage
        this._tradeSectorCreate.passStageCode = this.passStageCode
        this._tradeSectorCreate.open();
        this.isShowCreate = !this.isShowCreate;
    }
    else this._tradeSectorCreate.close();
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

  //#endregion

  openDetailComponent(id: string) {
    if (!this.isShowDetail) {
        this._detailComponent.indCltId = id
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

  actionDetail(event) {
    console.log(event)
    this.openCreateComponent(event.type, event.id);
  }

}

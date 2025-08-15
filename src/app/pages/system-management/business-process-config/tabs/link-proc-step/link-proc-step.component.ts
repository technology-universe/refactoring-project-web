import { Component, OnInit, SimpleChange, ViewChild, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ProcStepsLinkModel, ActionProcStepsLinkModel, SaveProcStepsLinkModel, AdmstrProcedSectorModel, AdmstrProcedModel } from '../../shared/models/bp.model';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BPService } from '../../shared/services/bp.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateComponent } from './create/create.component';

@Component({
  selector: 'link-proc-step',
  templateUrl: './link-proc-step.component.html',
  styleUrls: ['./link-proc-step.component.scss']
})
export class LinkProcStepComponent implements OnInit {
  @Input() admstrProced: AdmstrProcedModel;
  @Input() admstrProcedSector: AdmstrProcedSectorModel;

  showingProcStepsLink: ProcStepsLinkModel[] = [];
  allProcStepsLink: number = 0;
  totalRowOfTable: number = 0;
  selectedProcess: any;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface =  { };

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "seqNum";

  @ViewChild(CreateComponent) _actionLinkModal: CreateComponent;

  actionData: ActionProcStepsLinkModel[] = [];
  havingSomeActions: boolean = false;

  //delete modal
  @ViewChild('saveModal') _saveModal: ConfirmModalComponent;
  @ViewChild('deleteModal') _deleteModal: ConfirmModalComponent;
  saveModalTitle: string = "busi-proc-config-tabs_link_save-title";
  saveModalSubTitle: string = "busi-proc-config-tabs_link_save-subtitle";
  saveModalModalType: string = "insert";

  deleteModalTitle: string = "busi-proc-config-tabs_link_delete-title";
  deleteModalSubTitle: string = "busi-proc-config-tabs_link_delete-subtitle";
  deleteModalModalType: string = "delete";

  constructor(public authService: AuthService, private bpService: BPService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChange) {
    this.checkAndLoadData()
  }

  checkAndLoadData(){
    this.page = 1;
    this.searchKey = '';
    if (this.admstrProced.id && this.admstrProcedSector.id) this.loadData(this.admstrProcedSector.id, this.admstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.admstrProcedSector.id, this.admstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.admstrProcedSector.id, this.admstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadData(admstrProcedSectorId: string, admstrProcedId: string, page: number, sort: string, sortBy: string, searchKey: string){
    this.isShowLoading = true;
    this.bpService.listPagingProcStepsLink(admstrProcedSectorId, admstrProcedId, page, sort, sortBy, searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      this.isShowLoading = false;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        if (data.content) {
          this.showingProcStepsLink = data.content as ProcStepsLinkModel[];
          this.actionData = data.content as ActionProcStepsLinkModel[]; 
          this.allProcStepsLink = data.numOfElements;
          this.totalRowOfTable = data.totalElements;
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  openCreateLinkModal(){
    let data = {
      data: null,
      action: "create",
      admstrProcedSector: this.admstrProcedSector,
      admstrProced: this.admstrProced
    }
    this._actionLinkModal.open(data)
  }

  openUpdateLinkModal(link: ProcStepsLinkModel) {
    let data = {
      data: link,
      action: "update",
      admstrProcedSector: this.admstrProcedSector,
      admstrProced: this.admstrProced
    }
    this._actionLinkModal.open(data)
  }

  openDeleteLinkModal(link: ProcStepsLinkModel) {
    this._deleteModal.open(link);
  }

  onActionLink($event){
    this.havingSomeActions = true;
    let data = $event.data as ActionProcStepsLinkModel;
    
    let actionModal = $event.action;
    if (actionModal === "update") {
      this.actionData = Basic.replaceOrAddObjectToArrayById(this.actionData, data);
      this._actionLinkModal.close();
      return;
    }

    let isDuplicate = false;
    for (let item of this.actionData) {
      if (item.source.id === data.source.id && item.target.id === data.target.id) {
        isDuplicate = true;
        break;
      }
    }
    if (isDuplicate) this.toast.error(this.translate.instant("busi-proc-config-tabs_link_action-duplicate"));
    else {
      this.actionData = Basic.replaceOrAddObjectToArrayById(this.actionData, data);
      this._actionLinkModal.close();
    }
  }

  onConfirmSave(){
    this._saveModal.open("");
  }

  submitSave(){
    let submitData = [] as SaveProcStepsLinkModel[];
    for (let data of this.actionData) {
      submitData.push({
        name: data.name,
        sourceId: data.source.id,
        targetId: data.target.id,
        source: data.source,
        target: data.target
      })
    }
    this.bpService.saveProcStepsLink(this.admstrProcedSector.id, this.admstrProced.id, submitData).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._saveModal.close();
        this.havingSomeActions = false;
        this.toast.success(this.translate.instant("busi-proc-config-tabs_link_save-success"));
        this.loadData(this.admstrProcedSector.id, this.admstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  submitDelete(link: ProcStepsLinkModel){
    this._deleteModal.close();
    this.havingSomeActions = true;
    this.actionData = Basic.removeObjByKey(this.actionData, link, "id");
    this.toast.success(this.translate.instant("busi-proc-config-tabs_link_delete-success"));
  }
}

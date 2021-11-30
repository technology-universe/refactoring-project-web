import { Component, OnInit, SimpleChange, EventEmitter, ViewChild, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ProcessModel, ProcStepModel, ActionProcStepModel, SelectionModel, AdmstrProcedSectorModel, AdmstrProcedModel } from '../../shared/models/bp.model';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BPService } from '../../shared/services/bp.service';
import { CreateProcStepComponent } from './create-proc-step/create-proc-step.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'config-proc-step',
  templateUrl: './config-proc-step.component.html',
  styleUrls: ['./config-proc-step.component.scss']
})
export class ConfigProcStepComponent implements OnInit {
  @Input() admstrProced: AdmstrProcedModel;
  @Input() admstrProcedSector: AdmstrProcedSectorModel;

  selectedAdmstrProcedSector: AdmstrProcedSectorModel = new AdmstrProcedSectorModel;
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel;
  showingProcSteps: ProcStepModel[] = [];
  allProcSteps: number = 0;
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

  @ViewChild(CreateProcStepComponent) _createProcStepComponent: CreateProcStepComponent;
  //delete modal
  @ViewChild(ConfirmModalComponent) _deleteModalProcStepComponent: ConfirmModalComponent;
  title: string = "busi-proc-config-procstep_delete-title";
  subTitle: string = "busi-proc-config-procstep_delete-subtitle";
  modalType: string = "delete";

  constructor(public authService: AuthService, private bpService: BPService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChange) {
    this.checkAndLoadData()
  }

  checkAndLoadData(){
    this.page = 1;
    this.searchKey = '';
    if (this.admstrProced.id && this.admstrProcedSector.id) this.getListPagingProcSteps(this.admstrProcedSector.id, this.admstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  subcribeOnSelectedToProcess(data: SelectionModel){
    this.selectedAdmstrProcedSector = data.admstrProcedSector;
    this.selectedAdmstrProced = data.admstrProced;
    this.getListPagingProcSteps(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  getListPagingProcSteps(admstrProcedSectorId: string, admstrProcedId: string, page: number, sort: string, sortBy: string, searchKey: string){
    try {
      this.isShowLoading = true;
      this.bpService.listPagingProcSteps(admstrProcedSectorId, admstrProcedId, page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          if (data.content) {
            this.showingProcSteps = data.content as ProcStepModel[];
            this.allProcSteps = data.numOfElements;
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.getListPagingProcSteps(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  changePage($event) {
    this.page = $event as number;
    this.getListPagingProcSteps(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  openCreateProcStepModal(){
    let modalData = {
      action: "create",
      data: null
    }
    this._createProcStepComponent.open(modalData);
  }

  openUpdateProcStepModal(data: ProcStepModel){
    let modalData = {
      action: "update",
      data: data
    }
    this._createProcStepComponent.open(modalData);
  }

  openDeleteProcStepModal(data: ProcStepModel){
    this._deleteModalProcStepComponent.open(data.id);
  }

  submitActionProcStep($event){
    let form = $event.data;
    let id = $event.id
    let action = $event.action;
    let actionData = {
      appliedFields: ["handlingTime", "upcExpWarningTime"],
      name: form.name,
      admstrProcedSector: {
        id: this.selectedAdmstrProcedSector.id
      },
      admstrProced: {
        id: this.selectedAdmstrProced.id
      },
      baseStep: {
        id: form.baseStep
      },
      handlingTime: !isNaN(parseFloat(form.handlingTime)) ? parseFloat(form.handlingTime) : null,
      upcExpWarningTime: !isNaN(parseFloat(form.upcExpWarningTime)) ? parseFloat(form.upcExpWarningTime) : null
    } as ActionProcStepModel;
    if (action === "create") this.create(actionData);
    if (action === "update") this.update(id, actionData);
  }

  create(data: ActionProcStepModel){
    try {
      this.bpService.createProcStep(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._createProcStepComponent.close();
          this.toast.success(this.translate.instant("busi-proc-config-procstep_create-success"));
          this.getListPagingProcSteps(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  update(id: string, data: ActionProcStepModel){
    try {
      this.bpService.updateProcStep(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._createProcStepComponent.close();
          this.toast.success(this.translate.instant("busi-proc-config-procstep_update-success"));
          this.getListPagingProcSteps(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  delete(id: string){
    try {
      this.bpService.deleteProcStep(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._deleteModalProcStepComponent.close();
          this.toast.success(this.translate.instant("busi-proc-config-procstep_delete-success"));
          this.getListPagingProcSteps(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}

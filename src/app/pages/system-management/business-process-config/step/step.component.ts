import { Component, OnInit, Output, ViewChild, EventEmitter } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute } from '@angular/router';
import { StepService } from '../shared/services/step.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActionStepModel, StepModel } from '../shared/models/step.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CreateStepComponent } from '../create-step/create-step.component';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'bpc-step',
  templateUrl: './step.component.html',
  styleUrls: ['./step.component.scss']
})
export class StepComponent implements OnInit {
  @Output() onSelect = new EventEmitter<string>();
  @Output() onDeleteStep = new EventEmitter<any>();

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  showingSteps: StepModel[] = [];
  allSteps: StepModel[] = [];
  selectedStepId: string = ""
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "sequenceNumber";
  //create/delete modal
  title: string;
  subTitle: string;
  modalType: string;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(CreateStepComponent) actionModal;

  constructor(public authService: AuthService, private stepService: StepService, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "asc";
        this.sortBy = data.sortBy ? data.sortBy : "sequenceNumber";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string){
    try {
      this.stepService.getListPagingSteps(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.changeUrl();
          this.getListSteps(searchKey);
          if (result.data.content) this.showingSteps = result.data.content as StepModel[];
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

  getListSteps(searchKey){
    try {
      this.stepService.getListSteps(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allSteps = result.data;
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

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    this.basicService.replaceUrlAfterSearch(currentUrl, this.page, this.sort, this.sortBy, this.searchKey);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  select(step: StepModel){
    this.selectedStepId = step.id;
    this.onSelect.emit(this.selectedStepId);
  }

  openUpdateModal(step: StepModel){
    let data = {
      action: "update",
      data: step
    }
    this.actionModal.open(data);
  }

  openCreateModal(){
    let data = {
      action: "create",
      data: null
    }
    this.actionModal.open(data);
  }

  submit($event){
    let type = $event.action;
    let submitData = $event.form as ActionStepModel;
    let id = $event.id as string;
    if (type === "create") this.submitCreateStep(submitData);
    else if (type === "update") this.submitUpdateStep(id, submitData);
  }

  submitCreateStep(data: ActionStepModel){
    try {
      this.stepService.createStep(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.actionModal.close();
          this.toast.success(this.translate.instant("busi-proc-config-step_create-success"));
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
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

  submitUpdateStep(id: string, data: ActionStepModel){
    try {
      this.stepService.updateStep(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.actionModal.close();
          this.toast.success(this.translate.instant("busi-proc-config-step_update-success"));
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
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

  openConfirmDeleteModal(id: string){
    this.title = "busi-proc-config-step_delete-title";
    this.subTitle = "busi-proc-config-step_delete-subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  delete(id: string){
    try {
      this.stepService.deleteStep(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.deleteModal.close();
          this.toast.success(this.translate.instant("busi-proc-config-step_delete-success"));
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
          if (id === this.selectedStepId) this.onDeleteStep.emit();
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

}

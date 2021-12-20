import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AdmstrProcedSectorModel, AdmstrProcedModel, UpdateProcessModel } from '../shared/models/bp.model';
import { BPService } from '../shared/services/bp.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@core/services/basic/basic.service';
import { UpdateComponent } from './update/update.component';

@Component({
  selector: 'app-process-management',
  templateUrl: './process-management.component.html',
  styleUrls: ['./process-management.component.scss']
})
export class ProcessManagementComponent implements OnInit {
  listProcesses: AdmstrProcedModel[] = [];
  totalProcesses: number = 0;
  selectedAdmstrProcedSectorId: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "code";

  @ViewChild(UpdateComponent) _updateModal: UpdateComponent;

  constructor(public authService: AuthService,private bpService: BPService, public toast: ToastrService, public translate: TranslateService, 
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService) { 
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.loadData(this.selectedAdmstrProcedSectorId, this.page, this.sort, this.sortBy, this.searchKey)
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    },{
      key: "sort",
      value: this.sort
    },{
      key: "sortBy",
      value: this.sortBy
    },{
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }

  loadData(admstrProcedSectorId:string, page: number, sort: string, sortBy:string, searchKey: string){
    this.isShowLoading = true;
    try {
      this.bpService.listPagingAdmstrProceds(admstrProcedSectorId, page, sort, sortBy, searchKey).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          this.changeUrl();
          if (data.content) this.listProcesses = data.content as AdmstrProcedModel[];
          this.totalProcesses = data.totalElements;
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

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.selectedAdmstrProcedSectorId, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.selectedAdmstrProcedSectorId, this.page, this.sort, this.sortBy, this.searchKey);
  }

  detail(proc: AdmstrProcedModel){
    this.routerService.navigate(['major-handling/process-management/detail', proc.id], {queryParams: {}});
  }

  criteriaDetail(proc: AdmstrProcedModel){
    this.routerService.navigate(['major-handling/process-management/criteria-detail', proc.id], {queryParams: {}});
  }

  edit(proc: AdmstrProcedModel){
    //open modal edit name
    this._updateModal.open(proc);
  }

  submitUpdateProcess($event){
    let id = $event.id;
    let data = {
      name: $event.name
    } as UpdateProcessModel;
    try {
      this.bpService.updateAdmstrProced(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._updateModal.close();
          this.loadData(this.selectedAdmstrProcedSectorId, this.page, this.sort, this.sortBy, this.searchKey);
          this.toast.success(this.translate.instant("process-management-edit_success"));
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

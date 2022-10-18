import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { EFormService } from '../shared/services/e-form.service';
import { ProcStepEFormModel } from '../shared/models/e-form.model';
import { TranslateService } from '@ngx-translate/core';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { ViewAttachFileModalComponent } from '@reused/view-attach-file-modal/view-attach-file-modal.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-e-form',
  templateUrl: './e-form.component.html',
  styleUrls: ['./e-form.component.scss']
})
export class EFormComponent implements OnInit {
  code: string = "PBProcStepEForm";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listData: ProcStepEFormModel[] = [];
  totalData: number = 0;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search & sort
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";

  @ViewChild(ViewAttachFileModalComponent) _fileViewer: ViewAttachFileModalComponent;
  @ViewChild(ConfirmModalComponent) _confirmModal: ConfirmModalComponent;
  title: string = "busi-proc-e_form_delete_title";
  subTitle: string = "busi-proc-e_form_delete_subtitle";
  modalType: string = "delete";

  constructor(public authService: AuthService, public toast: ToastrService, private eFormService: EFormService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService, private mainService: MainService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
    this.loadObjFields();
  }

  loadData(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string) {
    this.isShowLoading = true;
    this.eFormService.getListPagingProcStepEForm(page, pageSize, sort, sortBy, searchKey).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.listData = data.content;
        this.totalData = data.totalElements;
        this.changeUrl();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // }, {
    //   key: "sort",
    //   value: this.sort
    // }, {
    //   key: "sortBy",
    //   value: this.sortBy
    // }, {
    //   key: "searchKey",
    //   value: this.searchKey
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.routerService.navigate(
      [],  // Remain on current route
      {
      relativeTo: this.activatedRoute,
      queryParams: {
        page: this.page,
        sort: this.sort,
        sortBy: this.sortBy,
        searchKey: this.searchKey
      },
      queryParamsHandling: 'merge'  // Merge new params with existing params
      })
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.objFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  //#region Action Btn
  viewAttachFile(data: ProcStepEFormModel) {
    this._fileViewer.open(data.fileTemplateURL);
  }

  designEForm(data: ProcStepEFormModel) {
    this.routerService.navigate([`major-handling/e-form/design`, data.id], {queryParams: {}});
  }

  delete(data: ProcStepEFormModel) {
    this._confirmModal.open(data.id);
  }

  submitDelete(id: string){
    this.eFormService.deleteProcStepEForm(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
        this._confirmModal.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  } 

  edit(data: ProcStepEFormModel) {
    this.routerService.navigate([`major-handling/e-form/update`, data.id], {queryParams: {}});
  }

  create() {
    this.routerService.navigate([`major-handling/e-form/create`], {queryParams: {}});
  }


}

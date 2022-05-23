import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { EFormService } from '../../shared/services/e-form.service';
import { ProcStepEFormModel, ProcStepEFormDetailModel } from '../../shared/models/e-form.model';
import { ViewAttachFileModalComponent } from '@reused/view-attach-file-modal/view-attach-file-modal.component';
import { CreateInputComponent } from './create/create-input/create-input.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-design',
  templateUrl: './design.component.html',
  styleUrls: ['./design.component.scss']
})
export class DesignComponent implements OnInit {
  code: string = "PBProcStepEFormDetail";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "filetemplateurl"];
  limitDataType: string[] = ["string", "code", "mail", "int", "decimal", "phone"]

  isShowLoading: boolean = false;
  @ViewChild(ViewAttachFileModalComponent) _fileViewer: ViewAttachFileModalComponent;
  @ViewChild(CreateInputComponent) _actionModal: CreateInputComponent;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  dataId: string = "";
  showingData: ProcStepEFormDetailModel[] = [];
  totalData: number = 0;
  procStepEFormData: ProcStepEFormModel = new ProcStepEFormModel;

  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "InputNameOnFile";
  //delete
  @ViewChild(ConfirmModalComponent) _confirmModal: ConfirmModalComponent;
  title: string = "busi-proc-e_form_design_delete_title";
  subTitle: string = "busi-proc-e_form_design_delete_subtitle";
  modalType: string = "delete";

  constructor(private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute, private routerService: Router,
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private eFormService: EFormService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  ngOnInit(): void {
    this.loadData(this.dataId);
    this.loadProcStepEForm(this.dataId);
    this.loadObjFields();
  }


  loadObjFields(){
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

  loadProcStepEForm(id: string){
    this.eFormService.readProcStepEForm(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.procStepEFormData = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData(id: string) {
    this.isShowLoading = true;
    this.eFormService.getListProcStepEFormDetailByProcStepEForm(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      this.isShowLoading = false;
      if (result.code == 0) {
        this.showingData = result.data;
        this.totalData = this.showingData.length;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  changePage($event) {
    this.page = $event;
  }

  calcOrderNum(index: number) {
    return (this.pageSize * (this.page - 1)) + (index + 1)
  }

  checkToShowDataType(dataType: string){
    let returnName = "";
    let checkData = this.eFormService.getEFormDataType();
    for (let data of checkData) {
      if (data.code == dataType) {
        returnName = data.name;
        break;
      }
    }
    return this.translate.instant(returnName);
  }
  
  back(){
    // this.basicService.backToPreviousPage(`major-handling/e-form`);
    this.routerService.navigate([`major-handling/e-form`])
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

  edit(data){
    this._actionModal.open(data, this.procStepEFormData, "update")
  }

  delete(data: ProcStepEFormDetailModel){
    this._confirmModal.open(data);
  }

  onSubmitDelete(data: ProcStepEFormDetailModel){
    this.eFormService.deleteProcStepEFormDetail(data.id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.loadData(this.dataId);
        this._confirmModal.close();
        this.toast.success(this.translate.instant("busi-proc-e_form_design_delete_success"));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  create() {
    // this._actionModal.open(null, this.procStepEFormData, "create")
    this.routerService.navigate([`report-form/management/design/create`], {queryParams: {}});
  }

  viewFile(){
    this._fileViewer.open(this.procStepEFormData.fileTemplateURL);
  }

  viewDesign(){
    this.routerService.navigate([`report-form/management/design/view`, this.dataId], {queryParams: {}});
  }

  onActionSuccess(){
    this.loadData(this.dataId);
  }

}

import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { EFormService } from '../../shared/services/e-form.service';
import { ProcStepEFormModel } from '../../shared/models/e-form.model';
import { ViewAttachFileModalComponent } from '@reused/view-attach-file-modal/view-attach-file-modal.component';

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

  isShowLoading: boolean = false;
  @ViewChild(ViewAttachFileModalComponent) _fileViewer: ViewAttachFileModalComponent;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  dataId: string = "";
  showingData: any[] = [];
  totalData: number = 0;
  procStepEFormData: ProcStepEFormModel = new ProcStepEFormModel;

  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "InputNameOnFile";

  constructor(private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute, 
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
        console.log(this.objFields)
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
        console.log(this.showingData)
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
    switch (dataType) {
      case 'string':
        returnName = 'global_datatype_string';
        break;
      case 'int':
        returnName = 'global_datatype_int';
        break;
      case 'decimal':
        returnName = 'global_datatype_decimal';
        break;
      case 'code':
        returnName = 'global_datatype_code';
        break;
      case 'mail':
        returnName = 'global_datatype_mail';
        break;
      case 'phone':
        returnName = 'global_datatype_phone';
        break;
      case 'date':
        returnName = 'global_datatype_date';
        break;
      case 'time':
        returnName = 'global_datatype_time';
        break;
      default:
        break;
    }
    return this.translate.instant(returnName);
  }
  
  back(){
    this.basicService.backToPreviousPage(`major-handling/e-form`);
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

  }

  delete(data){
    
  }

  create() {

  }

  viewFile(){
    this._fileViewer.open(this.procStepEFormData.fileTemplateURL);
  }

}

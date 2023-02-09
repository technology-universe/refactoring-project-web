import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { EFormService } from '../../../shared/services/e-form.service';
import { ProcStepEFormModel, ProcStepEFormDetailModel } from '../../../shared/models/e-form.model';
import { ViewAttachFileModalComponent } from '@reused/view-attach-file-modal/view-attach-file-modal.component';
import { AutoFormRegex } from '@core/lib/auto-form-regex';

@Component({
  selector: 'app-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  isShowLoading: boolean = false;
  @ViewChild(ViewAttachFileModalComponent) _fileViewer: ViewAttachFileModalComponent;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataId: string = "";
  showingData: ProcStepEFormDetailModel[] = [];
  totalData: number = 0;
  procStepEFormData: ProcStepEFormModel = new ProcStepEFormModel;

  constructor(private authService: AuthService, private activatedRoute: ActivatedRoute, public toast: ToastrService, 
    public basicService: BasicService, public translate: TranslateService, private eFormService: EFormService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  ngOnInit(): void {
    this.loadData(this.dataId)
    this.loadProcStepEForm(this.dataId);
  }

  back(){
    this.basicService.backToPreviousPage(`major-handling/e-form/design/${this.dataId}`);
  }

  loadData(id: string) {
    this.isShowLoading = true;
    this.eFormService.getListProcStepEFormDetailByProcStepEForm(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      this.isShowLoading = false;
      if (result.code == 0) {
        this.showingData = result.data;
        this.totalData = this.showingData.length;
        for (let item of this.showingData) {
          item['value'] = ""
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion

  //#region View File
  viewFile(){
    this._fileViewer.open(this.procStepEFormData.fileTemplateURL);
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
  //#endregion
}

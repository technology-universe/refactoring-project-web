import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { AuthService } from '@app/core/services/auth/auth.service';
import { admstrProced, eformData } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { saveAs } from 'file-saver';
import { appendTokenToUrl } from '@app/core/utils/token.util';

@Component({
  selector: 'e-form-response',
  templateUrl: './e-form-response.component.html',
  styleUrls: ['./e-form-response.component.scss']
})
export class EFormResponseComponent implements OnInit {
  totalData: number
  eform: any;
  showingData: any;
  fileTemplateURL: string;
  srcUrl: string;
  isLoading: boolean = false
  title: string;
  documentId: string;
  eFormId: string;
  name:string
  @Input()
  get admstrProced(): admstrProced { return this._admstrProced }
  set admstrProced(admstrProced: admstrProced) {
    if (admstrProced) {
      this.documentId = admstrProced.documentId
      this.loadListEForm(admstrProced.admstrProcedSectorId, admstrProced.id);
    }
  }
  private _admstrProced: admstrProced = null
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(ViewAttachFileModalComponent) _fileViewer: ViewAttachFileModalComponent;
  selectboxTitle: string = "search-widget-selectbox_e-form";
  constructor(
    public translate: TranslateService,
    public toast: ToastrService,
    public authService: AuthService,
    private documentService: DocumentService,
  ) { }

  ngOnInit(): void {}
  loadListEForm(admstrProcedSectorId, id) {
    this.documentService.getListEform(admstrProcedSectorId, id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.eform = result.data
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })

  }
  loadListProcStepEForm(id) {
    this.documentService.getListProcStepEform(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.totalData = result.data.length
        this.showingData = result.data
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })

  }
  onChangeEForm(e) {
    this.fileTemplateURL = e.data.fileTemplateURL
    // this.srcUrl = e.data.fileTemplateURL
    this.eFormId = e.id;
    this.loadListProcStepEForm(e.id)
    this.loadInfoEform(e.id)
  }
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  submit() {
    this.tranferData();
    this.isLoading = true;
  }
  tranferData() {
    let data = []

    for (let i = 0; i < this.totalData; i++) {
      if (this.showingData[i].inputRequired == '1' && !this.showingData[i].value) {
        this.toast.error('Không được bỏ trống các trường bắt buộc');
        return;
      }
      let object: eformData = {
        document: {
          id: this.documentId
        },
        procStepEFormDetail: {
          id: this.showingData[i].id
        },
        value: this.showingData[i].value
      }
      data.push(object)
    }
    this.saveInput(data);
  }
  saveInput(data) {
    this.documentService.saveEformData(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.createFile();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  createFile() {
    this.documentService.createEformData(this.eFormId,this.documentId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(result.message)
        let data = result.data;
        this.name= data.name
        this.getUrlSrc(data.url)
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  getUrlSrc(path) {
    this.srcUrl = this.documentService.getUrlSrc(path);
  }
  loadInfoEform(id){
    this.documentService.LoadInfoProcStepEform(id,this.documentId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let length = result.data.length
        let data = result.data
        if(length>0){
          this.checkInsertValue(data)

        }

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  checkInsertValue(data){
    for (let i = 0; i < this.totalData; i++) {
      this.showingData.filter((item)=>{
        if(item.id == data[i].procStepEFormDetail?.id){
          item.value = data[i].value
        }
      })
    }
  }
  openViewFile() {
    this._fileViewer.open(this.fileTemplateURL);
  }
  contentLoaded() {
    this.isLoading = false;
  }
  download() {
    // saveAs(this.srcUrl, this.name);
    this.documentService.downloadProcStepEform(this.srcUrl).subscribe(res => {
      saveAs(res, this.name);
    });
  }
  appendTokenToUrl = appendTokenToUrl;
}

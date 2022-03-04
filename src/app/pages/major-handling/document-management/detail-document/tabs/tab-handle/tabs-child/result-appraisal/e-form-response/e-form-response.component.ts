import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { AuthService } from '@app/core/services/auth/auth.service';
import { admstrProced } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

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
  title: string
  @Input()
  get admstrProced(): admstrProced { return this._admstrProced }
  set admstrProced(admstrProced: admstrProced) {
    if (admstrProced) {
      this.loadListEForm(admstrProced.admstrProcedSectorId, admstrProced.id);
      // console.log(admstrProced)
    }
  }
  private _admstrProced: admstrProced = null
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  @ViewChild(ViewAttachFileModalComponent) _fileViewer: ViewAttachFileModalComponent;
  selectboxTitle: string = "search-widget-selectbox_e-form";
  constructor(
    // private layerListService: LayerListService,
    public translate: TranslateService,
    public toast: ToastrService,
    public authService: AuthService,
    private documentService: DocumentService,
    // readonly mapService: MapService,
    // public activatedRoute: ActivatedRoute,
  ) { }

  ngOnInit(): void {

  }
  loadListEForm(admstrProcedSectorId, id) {
    try {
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
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  loadListProcStepEForm(id) {
    try {
      this.documentService.getListProcStepEform(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // debugger
          this.totalData = result.data.length
          this.showingData = result.data
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  onChangeEForm(e) {
    this.fileTemplateURL = e.data.fileTemplateURL
    // this.srcUrl = e.data.fileTemplateURL
    this.loadListProcStepEForm(e.id)
  }
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  submit() {

  }
  openViewFile() {
    this._fileViewer.open(this.fileTemplateURL);
  }
  contentLoaded() {
    this.isLoading = false;
  }
  download() { 
    // saveAs(row.fileURL, row.fileName);

  }
}

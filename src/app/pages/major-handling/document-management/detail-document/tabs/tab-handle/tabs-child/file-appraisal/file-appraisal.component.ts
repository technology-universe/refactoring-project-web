import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { CriteriaChildComponent } from '../../../../modal/criteria-child/criteria-child.component';

@Component({
  selector: 'file-appraisal',
  templateUrl: './file-appraisal.component.html',
  styleUrls: ['./file-appraisal.component.scss']
})
export class FileAppraisalComponent implements OnInit {
  //pagination
  appraisalTypeCode:string="APPRAISE_DOC";
  page: number;
  pageSize: number = 5;
  totalDocs: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(CriteriaChildComponent) viewChildCri:any
  constructor(
    // private routerService: Router,
    // public activatedRoute: ActivatedRoute,
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,

  ) { }

  ngOnInit(): void {
    this.getListCriteriaFile();
  }
  changePage($event) {
    this.page = $event as number;
  }

  viewChildCriteria(){
    this.viewChildCri.open();
  }
  getListCriteriaFile(){
    try {
      this.documentService.getProcStepLinkByID(this.appraisalTypeCode, "this.admstrProcedSectorId").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { CriteriaDoc } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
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
  appraisalTypeCode: string = "APPRAISE_DOC";
  page: number = 1;
  pageSize: number = 5;
  totalDocs: number = 0;
  admstrProcedSectorId: string;
  sort: string = "asc";
  sortBy: string = "code";
  searchKey: string = '';
  listCriteriaFile: CriteriaDoc[] = [];
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(CriteriaChildComponent) viewChildCri: any
  constructor(
    // private routerService: Router,
    // public activatedRoute: ActivatedRoute,
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,
    public basicService: BasicService,


  ) { }

  ngOnInit(): void {
    this.documentService.admstrProcedSectorIdObservable.subscribe(res => {
      if (res != '') {
        this.admstrProcedSectorId = res;
        this.getListCriteriaFile();
        console.log(this.admstrProcedSectorId)
        this.getListCriteriaFile();
      }
    })

  }
  changePage($event) {
    this.page = $event as number;
    this.getListCriteriaFile();
  }

  viewChildCriteria() {
    this.viewChildCri.open();
  }

  getListCriteriaFile() {
    try {
      this.documentService.getListCriteriaFile(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, this.appraisalTypeCode, this.admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data  = result.data as ListPagingModel;
          this.changeUrl();
          if (data.content) { this.listCriteriaFile = data.content as CriteriaDoc[]; }
          this.totalDocs = data.totalElements;
          // this.getData();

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
  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    }, {
      key: "sort",
      value: this.sort
    }, {
      key: "sortBy",
      value: this.sortBy
    }, {
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }
}

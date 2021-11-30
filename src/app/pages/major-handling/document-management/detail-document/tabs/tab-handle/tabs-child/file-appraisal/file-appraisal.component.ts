import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { admstrProcedCriteria, CriteriaDoc } from '@app/pages/major-handling/shared/models/document.model';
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
  admstrProcedId: string;
  searchKey: string = "";
  sortBy: string = "name"
  sortOrder: string = "asc";
  parentId: string = '';
  selectedDocumentId: string;
  admstrProcedCriteria: admstrProcedCriteria[] = [];
  listCriteria: admstrProcedCriteria[] = [];
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(CriteriaChildComponent) viewChildCri: any
  constructor(
    // private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,
    public basicService: BasicService,


  ) {
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
    })
  }

  ngOnInit(): void {
    this.documentService.admstrProcedSectorIdObservable.subscribe(res => {
      if (res != '') {
        this.admstrProcedId = res;
        this.getListCriteria();
      }
    })
    this.getListDocCriteria();
  }
  // changePage($event) {
  //   this.page = $event as number;
  //   this.getListCriteriaFile();
  // }

  viewChildCriteria(id) {
    // console.log(id)
    let dataChild = this.admstrProcedCriteria.filter(item => item.criteria?.parent?.id == id )
    let data =this.admstrProcedCriteria.filter(item => item.criteria?.id == id ) 
    this.viewChildCri.open(data,dataChild);
  }

  getListCriteria() {
    try {
      this.documentService.getListCriteriaFile(this.sortOrder, this.sortBy, this.searchKey, this.admstrProcedId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          this.admstrProcedCriteria = result.data;
          // console.log(result.data)
          this.checkData(result.data);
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
  checkData(data: admstrProcedCriteria[]) {
    this.listCriteria = data.filter(item => item.criteria.appraisalType.code == this.appraisalTypeCode && item.criteria.parent == null);
    // console.log(this.admstrProcedCriteria)
  }
  getListDocCriteria() {
    try {
      this.documentService.getListDocCriteriaFile(this.selectedDocumentId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result.data)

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
  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    if (this.admstrProcedId) this.getListCriteria();
  }
  // changeUrl() {
  //   let currentUrl = window.location.pathname;
  //   let data = [{
  //     key: "page",
  //     value: this.page
  //   }, {
  //     key: "sort",
  //     value: this.sort
  //   }, {
  //     key: "sortBy",
  //     value: this.sortBy
  //   }, {
  //     key: "searchKey",
  //     value: this.searchKey
  //   }] as ChangeURLModel[];
  //   this.basicService.replaceUrlParams(currentUrl, data);
  // }
}

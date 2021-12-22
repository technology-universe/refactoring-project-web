import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { admstrProcedCriteria, DocCriteria, docDetail } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { AppraisalComponent } from '../../../../modal/appraisal/appraisal.component';
import { CriteriaChildComponent } from '../../../../modal/criteria-child/criteria-child.component';

@Component({
  selector: 'file-appraisal',
  templateUrl: './file-appraisal.component.html',
  styleUrls: ['./file-appraisal.component.scss']
})
export class FileAppraisalComponent implements OnInit {
  //pagination
  // appraisalTypeCode: string = "APPRAISE_DOC";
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
  listDocCriteria: DocCriteria[] = [];
  documentDetail:docDetail;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(CriteriaChildComponent) viewChildCri: any
  @ViewChild(AppraisalComponent) appraisal

  @Input() appraisalTypeCode: string;
  // @Output() refesDocument = new EventEmitter<string>();

  constructor(
    private routerService: Router,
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
    this.getDocumentID(this.selectedDocumentId)
    // this.documentService.documentDetailObservable.subscribe(res => {
    //   if (res != null) {
    //     this.admstrProcedId = res.admstrProced.id;
    //     this.getListCriteria();
    //   }
    // })
    // this.getListDocCriteria();
  }
  // changePage($event) {
  //   this.page = $event as number;
  //   this.getListCriteriaFile();
  // }
  getDocumentID(id) {
    try {
      this.documentService.getDocsByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.documentDetail = result.data;
          this.admstrProcedId = this.documentDetail.admstrProced.id;
          this.getListCriteria();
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
  viewChildCriteria(id) {
    let dataChild = this.admstrProcedCriteria.filter(item => item.criteria?.parent?.id == id)
    let data = this.admstrProcedCriteria.filter(item => item.criteria?.id == id)
    this.viewChildCri.open(data, dataChild);
  }

  getListCriteria() {
    try {
      this.documentService.getListCriteriaFile(this.sortOrder, this.sortBy, this.searchKey, this.admstrProcedId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // let data = result.data as ListPagingModel;
          console.log(result.data)
          this.admstrProcedCriteria = result.data;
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
    this.getListDocCriteria();
  }
  getListDocCriteria() {
    try {
      this.documentService.getListDocCriteriaFile(this.selectedDocumentId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.mapCriteriaAndDoc(result.data);
          this.documentService.shareRefesDocumentDetail(true);
          // this.refesDocument.emit('a')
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
  mapCriteriaAndDoc(data) {
    for (let cri of this.listCriteria) {
      let dataMap = data.filter(item => item.criteria.id == cri.criteria.id)
      if(dataMap.length ==1){
        cri.mapDoc = dataMap[0];
      }
    }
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
  actionAppraisal(data) {
    data.body.document = { id: this.selectedDocumentId }
    if(data.id){
      this.update(data.body,data.id);
    }
    else this.create(data.body);

  }
  update(data,id){
    try {
      this.documentService.updateAppraisal(data,id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          this.appraisal.close();
          this.getListDocCriteria();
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
  create(data){
    try {
      this.documentService.createAppraisal(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          this.appraisal.close();
          this.getListDocCriteria();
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
  openModal(data) {
    this.appraisal.open(data);
  }
  viewLegalDoc(){
    localStorage.setItem('fileAppraisalUrl', this.routerService.url);
    this.routerService.navigate(['category/industry-and-trade/22'])
  }
}

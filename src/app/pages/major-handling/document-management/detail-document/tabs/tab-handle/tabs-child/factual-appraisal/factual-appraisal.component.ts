import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { admstrProcedCriteria } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { CriteriaChildComponent } from '../../../../modal/criteria-child/criteria-child.component';

@Component({
  selector: 'factual-appraisal',
  templateUrl: './factual-appraisal.component.html',
  styleUrls: ['./factual-appraisal.component.scss']
})
export class FactualAppraisalComponent implements OnInit {
  appraisalTypeCode:string="APPRAISE_ACTUAL";
  admstrProcedId:string;
  admstrProcedCriteria: admstrProcedCriteria[] = [];
  listCriteria: admstrProcedCriteria[] = [];
  selectedDocumentId:string;
  //pagination
  page: number =1 ;
  pageSize: number = 5;
  searchKey:string='';
  sortBy: string = "name"
  sortOrder: string = "asc";
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(CriteriaChildComponent) viewChildCri:any

  constructor(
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
  viewChildCriteria(id) {
    // console.log(id)
    // let data = this.admstrProcedCriteria.filter(item => item.criteria?.parent?.id == id )
    // this.viewChildCri.open(data);

    let dataChild = this.admstrProcedCriteria.filter(item => item.criteria?.parent?.id == id )
    let data =this.admstrProcedCriteria.filter(item => item.criteria?.id == id ) 
    this.viewChildCri.open(data,dataChild);
  }

  getListCriteria() {
    try {
      this.documentService.getListCriteriaFile(this.sortOrder, this.sortBy, this.searchKey, this.admstrProcedId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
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
    // console.log(this.listCriteria)
  }
  getListDocCriteria() {
    try {
      this.documentService.getListDocCriteriaFile(this.selectedDocumentId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result.data)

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
}

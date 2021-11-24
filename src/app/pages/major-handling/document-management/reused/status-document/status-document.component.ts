import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { statisticPBDoc } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'status-document',
  templateUrl: './status-document.component.html',
  styleUrls: ['./status-document.component.scss']
})
export class StatusDocumentComponent implements OnInit {
  header:any;
  // @Input()
  // get dataHeader(): any { return this._dataHeader; }
  // set dataHeader(dataHeader: any) {
  //   // debugger
  //   if (dataHeader != null) {
  //     this.header = dataHeader;
  //     this.selectStatus(this.header[0]);
  //   }
  //   if (dataHeader == null) {
  //   }
  // }
  // private _dataHeader = null;

  // @Output() status = new EventEmitter<any>();

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService, 
    // private routerService: Router,
    // public activatedRoute: ActivatedRoute,
    // public basicService: BasicService,
    private documentService: DocumentService
  ) { }

  ngOnInit() {
    let data: statisticPBDoc = {
      timeType: null,
      year: null,
      quarter: null,
      month: null,
      fromDate: null,
      toDate: null,
      departmentCode: null,
      criteriaCode: "status",
      admstrProcedCode: null,
    }
    this.getAPIDoc(data);

  }
  // selectStatus(item){
  //   this.status.emit(item);
  // }
  getAPIDoc(data) {
    try {
      this.documentService.createStatisticPBDoc(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result);
          let cri = result.data.structure.criteria.values;
          let data = result.data.statistic;
          this.genderDataHeader(cri, data);
          // this.toast.success(result.message);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  genderDataHeader(cri, data) {
    for (let i = 0; i < data.length; i++) {
      let item = cri.filter(item => item.code === data[i].code);
      if (item.length > 0) {
        data[i].name = item[0].name;
      }
    }
    this.header = data;
  }
}

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { statisticPBDoc } from '../../shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'docs-status',
  templateUrl: './docs-status.component.html',
  styleUrls: ['./docs-status.component.scss']
})
export class DocsStatusComponent implements OnInit {
  header:any;

  constructor( public authService: AuthService, public toast: ToastrService, private documentService: DocumentService, public translate: TranslateService ) { 
    
  }

  ngOnInit() {
    let data: statisticPBDoc = {
      timeType: null,
      year: null,
      quarter: null,
      month: null,
      fromDate: null,
      toDate: null,
      departmentCode: "all",
      criteriaCode: "status",
      admstrProcedCode: "all"
    }
    this.getAPIDoc(data);

  }

  getAPIDoc(data) {
    try {
      this.documentService.createStatisticPBDoc(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let cri = result.data.structure.criteria.values;
          let data = result.data.statistic;
          this.genderDataHeader(cri, data);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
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
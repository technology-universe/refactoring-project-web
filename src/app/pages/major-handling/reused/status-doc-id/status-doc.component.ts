import { Component, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { DocAssignService } from '../../business-process/doc-assign/reused/service/service-doc-assign.service';
import { Router } from '@angular/router';
import { BPService } from '@app/pages/major-handling/shared/services/bp.service';
import { TranslateService } from '@ngx-translate/core';
import { DocumentService } from '../../shared/services/document.service';
import { statisticProcStep } from '../../shared/models/document.model';

@Component({
  selector: 'status-doc-id',
  templateUrl: './status-doc.component.html',
  styleUrls: ['./status-doc.component.scss']
})
export class StatusDocIdComponent implements OnInit {
  baseStepCode: string;
  url: string;
  header: any;
  data: any[] = [];
  dataStatistic: statisticProcStep;
  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private routerService: Router,
    // public activatedRoute: ActivatedRoute,
    // public basicService: BasicService,
    private docAssignServie: DocAssignService,
    private bpService: BPService,
    private documentService: DocumentService

  ) { }

  ngOnInit() {
    this.checkUrl();

  }
  checkUrl() {
    let url = this.routerService.url;
    url = url.replace('/major-handling/', "");
    url = url.replace('-', "_");

    let arr = url.split('?');

    this.baseStepCode = arr[0].toUpperCase();
    let data = {
      baseStepCode: this.baseStepCode,
      statusCode: null,
      type:"all"
    }
    this.getStatistic(data)
    // console.log(this.baseStepCode)
  }
  getStatistic(data) {
    try {
      this.documentService.getStatisticId(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dataStatistic = result.data;
          this.genderDataHeader(this.dataStatistic);
          // console.log(this.dataStatistic)
          // this.data = result.data;
          // this.getStatusDoc();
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
  genderDataHeader(data :statisticProcStep) {
    let cri = data.structure.statuses;
    let criCount = data.statistic;
    for(let code of cri){
      let value = criCount.filter(item=>item.code ==code.code)
      if(value.length==1){
        code.value = value[0].value;
      }
    }
    this.header = cri;
  }

}

import { Component, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { DocAssignService } from '../../business-process/doc-assign/reused/service/service-doc-assign.service';
import { Router } from '@angular/router';
import { BPService } from '@app/pages/major-handling/shared/services/bp.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'status-doc-id',
  templateUrl: './status-doc.component.html',
  styleUrls: ['./status-doc.component.scss']
})
export class StatusDocIdComponent implements OnInit {
  baseStepCode: string;
  url: string;
  header: any;
  data: any[]=[];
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
    private routerService: Router,
    // public activatedRoute: ActivatedRoute,
    // public basicService: BasicService,
    private docAssignServie: DocAssignService,
    private bpService: BPService,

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
    this.getListBaseStep();
    // console.log(this.baseStepCode)
  }
  getListDoc() {
    try {
      this.docAssignServie.listAdmstrDocs("", this.url).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result)
          this.data = result.data;
          // this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.url, this.pageSize);
          this.getStatusDoc();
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
  getListBaseStep() {
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result)
          for (let step of result.data) {
            // debugger
            if (step.code === this.baseStepCode) {
              this.url = `&currProcStepId=${step.id}`;
            }
          }
          this.getListDoc();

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
  getStatusDoc() {
    try {
      this.docAssignServie.getStatusDoc().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result);
          this.genderDataHeader(result.data);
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
  genderDataHeader(cri) {
    for (let i = 0; i < cri.length; i++) {
      let item = this.data.filter(item => item.status.code === cri[i].code);
      cri[i].value = item.length;
    }
    this.header = cri;
  }
  
}

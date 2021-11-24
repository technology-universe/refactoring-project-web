import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { docDetail } from '../../shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  activeTab: string;
  selectedDocumentId:string;
  documentDetail: docDetail;

  constructor(
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
    })

  }
  ngOnInit(): void {
    this.getDocumentID(this.selectedDocumentId);
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
  }
  checkUrl() {
    let url = this.routerService.url;
    console.log(url)

    url = url.replace('/major-handling/', "");
    url = url.replace('-', "_");

    let arr = url.split('?');

    // this.baseStepCode = arr[0].toUpperCase();
  }
  back() {
    window.history.back();
    // this.routerService.navigate(['major-handling/document-management'], { queryParams: {} });
  }
  getDocumentID(id) {
    try {
      this.documentService.getDocsByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

          this.documentDetail = result.data;
          // this.admstrProcedSectorId = this.documentDetail.admstrProced.admstrProcedSectorId;
          // this.admstrProced = this.documentDetail.admstrProced.id;
          console.log(result);

          // if (this.documentDetail.currProcStep) {
          //   this.currentStep = this.documentDetail.currProcStep.id;
          // }
          
          // this.getProcStepDocumentID();
          // this.getProcStepDocumentLinkID();
          // console.log(this.documentDetail)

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

}

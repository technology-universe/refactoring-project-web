import { THIS_EXPR } from '@angular/compiler/src/output/output_ast';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { admstrProcedSector, docDetail } from '../../shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';

@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss']
})
export class DetailDocumentComponent implements OnInit {
  activeTab: string;
  selectedDocumentId:string;
  documentDetail: docDetail;
  admstrProcedSectorId: string;
  currentStep:string;
  admstrProcedSector:admstrProcedSector;
  admstrProced:string;
  node: any = null;
  link: any = null;
  constructor(
    // private routerService: Router,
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
  getDocumentID(id) {
    try {
      this.documentService.getDocsByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

          this.documentDetail = result.data;
          this.admstrProcedSectorId = this.documentDetail.admstrProced.admstrProcedSectorId;
          this.admstrProced = this.documentDetail.admstrProced.id;
          console.log(result);
          this.getAdmstrProcedSectorById(this.admstrProcedSectorId);
          if (this.documentDetail.currProcStep) {
            this.currentStep = this.documentDetail.currProcStep.id;
          }
          
          this.getProcStepDocumentID();
          this.getProcStepDocumentLinkID();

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
  getAdmstrProcedSectorById(id){
    try {
      this.documentService.getAdmstrProcedSectorById(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result)
          this.admstrProcedSector = result.data;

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
  getProcStepDocumentID() {
    try {
      this.documentService.getProcStepByID(this.admstrProced, this.admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result);
          this.node = { data: result.data, currentStep:this.currentStep}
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
  getProcStepDocumentLinkID() {
    try {
      this.documentService.getProcStepLinkByID(this.admstrProced, this.admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result);
          this.link = result.data;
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
  back() {
    window.history.back();
  }
}

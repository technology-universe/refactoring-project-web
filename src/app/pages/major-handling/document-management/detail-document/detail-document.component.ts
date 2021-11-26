import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { data } from 'jquery';
import { ToastrService } from 'ngx-toastr';
import { ModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { admstrProcedSector, docDetail, listStepDoc } from '../../shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';
import { ModuleGraphComponent } from './module/module-graph/module-graph.component';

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
  showTab:boolean=false;
  node: any = null;
  link: any = null;
  listStepDoc: listStepDoc[] = [];


  @ViewChild(ModuleGraphComponent) ViewGraphModal;
  @ViewChild(ModalAssignComponent) ModalAssign;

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
    this.checkUrl();
    this.getDocumentID(this.selectedDocumentId);
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
  }
  saveAssign(e){

  }
  getDocumentID(id) {
    try {
      this.documentService.getDocsByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

          this.documentDetail = result.data;
          this.admstrProcedSectorId = this.documentDetail.admstrProced.admstrProcedSectorId;
          this.admstrProced = this.documentDetail.admstrProced.id;
          // console.log(this.documentDetail);
          this.getAdmstrProcedSectorById(this.admstrProcedSectorId);
          // debugger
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
  getListDocStep() {
    try {
      this.documentService.getDocsStepByID(this.selectedDocumentId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.checkLog(result.data);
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
  checkLog(data) {
    // let i=0;i<this.listStepDoc.length; i++
    for (let stepDoc of this.listStepDoc) {
      for (let i = 0; i < data.length; i++) {
        if (data[i]?.currProcStep) {
          if(data[i].currProcStep.id == this.currentStep){
            this.documentDetail.dataLog = data[i];
          }
        }
      }
    }
    // console.log(this.documentDetail.dataLog)
  }

  getProcStepDocumentID() {
    try {
      this.documentService.getProcStepByID(this.admstrProced, this.admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result);
          this.node = { data: result.data, currentStep:this.currentStep};
          this.listStepDoc = result.data;
          this.getListDocStep();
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
  openGraph(){
    this.ViewGraphModal.open(this.node,this.link)
  }
  checkUrl() {
    let url = this.routerService.url;
    // console.log(url)

    url = url.replace('/major-handling/', "");
    // url = url.replace('/', "_");

    let arr = url.split('/');
    if(arr[0] == 'document-management'){
      this.showTab=false;
    }
    else{
      this.showTab=true;

    }

  }
  assignDoc() {
    let type = "Assign";
    this.ModalAssign.open(type);
  }
  returnDoc() {
    let type = "Return";
    this.ModalAssign.open(type);
  }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { admstrProced, admstrProcedCriteria, admstrProcedSector, docDetail, listStepDoc } from '../../shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';
import { ModalGraphComponent } from './modal/modal-graph/modal-graph.component';
import { InfoGeneralComponent } from './tabs/info-general/info-general.component';
import { BasicService } from '@app/core/services/basic/basic.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';

@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss']
})
export class DetailDocumentComponent implements OnInit {
  activeTab: string;
  baseUrl: string;
  selectedDocumentId: string;
  documentDetail: docDetail;
  admstrProcedSectorId: string;
  currentStep: string;
  admstrProcedSector: admstrProcedSector;
  admstrProced: admstrProced;
  assignee: string;
  showTab: boolean = false;
  node: any = null;
  link: any = null;
  data: any = null;
  buttonRender: any;
  title: string;
  linkProcStep: any = null;
  currentTab: string;
  listStepDoc: listStepDoc[] = [];
  resultDoc: any = null;
  listCriteria: admstrProcedCriteria[] = [];

  @ViewChild('tabset') tabset;
  @ViewChild(ModalGraphComponent) ViewGraphModal;
  @ViewChild(ModalAssignComponent) ModalAssign;
  @ViewChild(InfoGeneralComponent) infoGeneral;
  moverName: string;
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
      this.activeTab = params.id2;

    })
    this.activatedRoute.queryParams.subscribe(data => {
      this.currentTab = data.currentTab ? data.currentTab : "";
    })
  }

  ngOnInit(): void {
    // this.documentService.sharedocumentDetail(null);
    // this.changeUrl();
    this.getUsername();
    this.checkUrl();
    this.getDocumentID(this.selectedDocumentId);
    this.getListButton();
    // this.getListDocStep();
    this.documentService.refesDocumentDetailObservable.subscribe(res=>{
      if (res == true){
        this.getDocumentID(this.selectedDocumentId);
        // alert('ads')
      }
    })
  }

  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

      this.moverName = userDetail.lastName + ' ' + userDetail.firstName  ;

    } else {
    }
  }
  changeUrl() {

    let currentUrl = window.location.pathname;
    let data = [{
      key: "currentTab",
      value: this.currentTab
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }
  ngAfterViewInit(): void {
    if (!this.activeTab) {
      this.activeTab = "general-information";

    }
    this.tabset.select(this.activeTab);
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
    if (this.activeTab != 'document-handle') {
      this.currentTab = '';
      this.changeUrl();
    }
    this.routerService.navigate([this.baseUrl, this.selectedDocumentId, this.activeTab], {
      queryParams: {
        "currentTab": this.currentTab
      }
    });
  }
  saveAssign(data) {
    try {
      this.documentService.AssignDoc(data).subscribe(rs => {
        // this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this.toast.success(result.data.data[0].message);
          }
          else this.toast.success(result.message);
          this.ModalAssign.close();
          this.backParent();
          // this.unassigned();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      },
        error => {
          if (error.statusText && error.statusText == "Unknown Error") {
            this.toast.error(this.translate.instant("globle_system_error"))
          }
          else this.toast.error(error.statusText);
        })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  backParent() {
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    let arr = arrData.split('/');
    let urlNew = `/${arr[1]}/${arr[2]}`
    this.routerService.navigate([urlNew],{});
  }
  getDocumentID(id) {
    try {
      this.documentService.getDocsByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.documentDetail = result.data;
          this.admstrProcedSectorId = this.documentDetail.admstrProced.admstrProcedSectorId;
          this.admstrProced = this.documentDetail.admstrProced;
          this.title = this.documentDetail?.code + ' - ' + this.documentDetail?.name;
          // debugger
          // this.documentService.sharedocumentDetail(this.documentDetail);
          this.resultDoc = this.documentDetail?.result;
          this.getAdmstrProcedSectorById(this.admstrProcedSectorId);
          if (this.documentDetail.currProcStep) {
            this.currentStep = this.documentDetail.currProcStep.id;
          }
          this.getProcStepDocumentID();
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
  getAdmstrProcedSectorById(id) {
    try {
      this.documentService.getAdmstrProcedSectorById(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.admstrProcedSector = result.data;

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
  // getListDocStep() {
  //   try {
  //     this.documentService.getButtonDocs(this.selectedDocumentId).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         if (result?.data[0]?.assignee?.firstName) {
  //           this.assignee = result?.data[0]?.assignee?.lastName + ' ' + result?.data[0]?.assignee?.firstName  ;
  //         }
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
  //       else this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }
  getListButton() {
    try {
      this.documentService.getButtonDocs(this.selectedDocumentId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result?.data[0]?.assignee?.firstName) {
            this.assignee = result?.data[0]?.assignee?.lastName + ' ' + result?.data[0]?.assignee?.firstName  ;
          }
          if (result.data[0]?.nextProcStepLinks) {
            this.buttonRender = result.data[0]?.nextProcStepLinks;
            this.getStyle(this.buttonRender)
          }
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
  getStyle(data) {
    for (let item of data) {
      item.styleUI = JSON.parse(item.styleUI);
    }
  }
  // checkResult(data) {
  //   let count = this.listStepDoc.length;
  //   if (count > 0) {
  //     let idResult = this.listStepDoc[count - 1].id;
  //     let procedResult = data.filter(item => item?.currProcStep?.id == idResult);
  //     if (procedResult.length > 0) {
  //       this.resultDoc = procedResult[0]?.result;
  //     }
  //   }
  // }
  // checkLog(data) {
  //   for (let i = 0; i < data.length; i++) {
  //     if (data[i]?.currProcStep) {
  //       if (data[i].currProcStep.id == this.currentStep) {
  //         this.documentDetail.dataLog = data[i];
  //         this.data = { node: this.listStepDoc, currentStep: this.currentStep, prevProcStep: data[i].prevProcStep, link: this.linkProcStep, procStepLink: data[i].procStepLink };
  //       }
  //     }
  //   }
  // }
  actionDoc(id, item) {
    let title = item?.name;
    this.ModalAssign.open(title, this.selectedDocumentId, item);
  }
  getProcStepDocumentID() {
    try {
      this.documentService.getProcStepByID(this.admstrProced.id, this.admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listStepDoc = result.data;
          this.listStepDoc.sort(function (a, b) {
            return a?.baseStep?.seqNum - b?.baseStep?.seqNum;
          });
          this.getProcStepDocumentLinkID();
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
  getProcStepDocumentLinkID() {
    try {
      this.documentService.getProcStepLinkByID(this.admstrProced.id, this.admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.linkProcStep = result.data;
          this.data = { node: this.listStepDoc, currentStep: this.currentStep, link: this.linkProcStep };

          // this.toast.success(result.message);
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
  back() {
    window.history.back();
  }
  openGraph() {
    this.ViewGraphModal.open(this.data)
  }
  checkUrl() {
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    let arr = arrData.split('/');
    this.baseUrl = `/${arr[1]}/${arr[2]}`
    if (arr[2] == 'document-management') {
      this.showTab = false;
    }
    else {
      this.showTab = true;
    }
  }

}

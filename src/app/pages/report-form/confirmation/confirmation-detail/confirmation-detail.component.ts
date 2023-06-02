import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';
import { ReportConfirmService } from '../../shared/services/report-confirm.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { DetailComponent } from './detail/detail.component';
import { UpdateComponent } from './update/update.component';
import { RefuseModalComponent } from './refuse-modal/refuse-modal.component';

@Component({
  selector: 'app-confirmation-detail',
  templateUrl: './confirmation-detail.component.html',
  styleUrls: ['./confirmation-detail.component.scss']
})
export class ConfirmationDetailComponent implements OnInit {

  scrollbarConfig: PerfectScrollbarConfigInterface = {suppressScrollX: false,suppressScrollY: false};
  //pagination
  totalPost: number = 0;
  page: number = 1;
  pageSize: number = 10;
  //seach
  searchKey:string = '';
  isShowLoading:boolean = false;
  //
  extraCode: string;
  extraSubCode: string;
  listPost: any[] = [];
  showDataPost: any[] = [];
  selectedNodes: any[] = []

  //
  isCensor:boolean = false;
  refuseReason:string = '';
  rejectId:string = '';
  rejectMode:string = '';
  //
  objField:any[] = [];
  header: any[] = [];
  headerDetail:any[] = [];
  notShowingFieldHeader: string[] = ["id",  "updatedat", "statusupdat", "shape", "district", "ward", "objectid", "typecode",'censorshipstatus'];
  notShowingFieldHeaderDetail: string[] = ["id", "updatedat", "statusupdat", "shape", "district", "ward", "objectid", "typecode"];
  dateFormat:string[] = ["statusupdat", "updatedat", "createdat", "certexpdate", "certissueddate", "certexpdate", "certissueddate", "time", "endingdate", "startingdate", "startingdate"]
  //modal
  postDetail:any;
  title: string;
  subTitle: string;
  modalType: string;
  //
  statusSub:string = 'Status';
  @ViewChild(ConfirmModalComponent) actionModal;
  @ViewChild(DetailComponent) detailModal;
  @ViewChild(UpdateComponent) updateModal;
  @ViewChild(RefuseModalComponent) refuseModal;

  constructor( public layerListService:LayerListService,public reportConfirmService: ReportConfirmService ,public authService: AuthService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService) { 
      this.activatedRoute.params.subscribe(params => {
        this.extraCode = params.extracode;
      })
      this.activatedRoute.queryParams.subscribe(data => {
        this.extraSubCode = data.subcode ? data.subcode : '';    
      })
      
  }

  ngOnInit(): void {
    this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey, this.page);
    this.getObjField();
  }


  search($event){
    this.searchKey = $event.search_string;
    this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey, this.page);
    this.page = 1;
  }

  pageChanged($event) {
    this.page = $event as number;
    this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey,this.page);
  }

  getPostByCode(extraCode:string,extraSubCode:string, searchKey:string, page:number){
    this.isShowLoading = true;
    this.reportConfirmService.getReportConfirmByCensorStatusCode(extraCode,extraSubCode, searchKey, page, 0).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.showDataPost = result.data.content;
        this.totalPost = result.data.totalElements;
        this.isShowLoading = false;
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getObjField(){
    this.layerListService.getLayerFields(this.extraCode,this.extraSubCode).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.objField = result.data;     
        this.customHeader();
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  customHeader(){
    this.header =  this.objField.filter(e => !this.notShowingFieldHeader.includes(e.code.toLowerCase()));
    this.headerDetail = this.objField.filter(e => !this.notShowingFieldHeaderDetail.includes(e.code.toLowerCase())  );
  }
  // customData(){
  //     for (let i = 0; i < this.showDataPost.length; i++){
  //       let objectData = Object.keys(this.showDataPost[i]);
  //       // for (let key of objectData){
  //       //   // let a = this.dateFormat.filter(item => item == key.toLowerCase());
  //       //   // if (a.length > 0) {
  //       //   //   this.showDataPost[i][key] = this.formatDateToDDMMYYY(this.showDataPost[i][key])
  //       //   // }
  //       // }
  //     }

  //   //   for(var e in element){
  //   //     if(typeof element[e] === 'object' && element[e] !== null && !Array.isArray(element[e]) && e.toLowerCase() != 'status'){
  //   //       element[e] =  element[e].name;
  //   //     }
  //   //     if(e.toLowerCase() == 'status'){
  //   //       element[e] =  element[e].code;
  //   //     }
  //   //     let a = this.dateFormat.filter(item => item.toLowerCase() == e.toLowerCase())
  //   //     if (a.length > 0) {
  //   //       element[e] = this.formatDateToDDMMYYY(element[e])
  //   //     }
  //   //   }
  //   // });
  // }


  checkArray(row, item){
    let obj = row[Basic.lowercaseFirstLetter(item.code)];
    if(Array.isArray(obj)){
      return true
    }
    return false
  }
  returnData(row, item){
    let obj = row[Basic.lowercaseFirstLetter(item.code)] ? row[Basic.lowercaseFirstLetter(item.code)] : '';
    if(Array.isArray(obj)){
      if(obj.length > 0){
        let returnVal = '';
        for (let data of obj) {
          if (returnVal == "") returnVal = returnVal.concat(data.name);
          else returnVal = returnVal.concat("<br>" + data.name);
        }
        return returnVal;
      }
    }
    if (obj instanceof Object) {
      return obj.name;
    }
    // if(this.dateFormat.some(a=>a.toLowerCase() == item.code.toLowerCase()) && obj){
    //   return this.formatDate(obj);
    // }
    if(obj && item.dataType && item.dataType.toLowerCase().includes('date')){  
      return Basic.formatDateTime(obj);
    }
    return obj;     
  }
  returnStatus(row:any,code:string){
    row['statusUI'] = JSON.parse(row[Basic.lowercaseFirstLetter(code)].styleUI);
    return  row['statusUI'];
  }

                     
  back() {
    this.basicService.backToPreviousPage(`report-form/confirmation`);
  }


  // CRUD
  accept_reject(post:any, mode:string){
    if(mode == 'accept'){
      let data = {
        ListId: [post.id],
        Status: 1
      }
      this.reportConfirmService.updateListStatusReportConfirm(this.extraCode, this.extraSubCode, data).subscribe(rs=>{
        let result = rs as ApiReturnModel;
        if(result.code == 0){
          this.toast.success(this.translate.instant("enterprise-report-form-accept-success"));
          this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey,this.page);
        }else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })

    }else if(mode == 'reject'){
      this.rejectMode = 'reject';
      this.rejectId = post.id;
      this.refuseModal.open();
    }   
    
  }

  acceptList(){
    if(this.selectedNodes.length > 0){
      let ListId = []
      this.selectedNodes.forEach((node: { id: any; })=>{
        ListId.push(node.id)
      });
      let data = {
        ListId: ListId,
        Status: 1
      }
      this.reportConfirmService.updateListStatusReportConfirm(this.extraCode, this.extraSubCode, data).subscribe(rs=>{
        let result = rs as ApiReturnModel;
        if(result.code == 0){
          this.toast.success(this.translate.instant("enterprise-report-form-accept-success"));
          this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey,this.page);
          this.actionModal.close();
        }else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  }

  reject(){
    let data = {
      ListId: [this.rejectId],
      Status: 2,
      RefuseReason: this.refuseReason
    }
    this.reportConfirmService.updateListStatusReportConfirm(this.extraCode, this.extraSubCode, data).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.toast.success(this.translate.instant("enterprise-report-form-accept-success"));
        this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey,this.page);
        this.actionModal.close();
          this.refuseModal.close();
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  rejectList(){
    if(this.selectedNodes.length > 0){
      let ListId = []
      this.selectedNodes.forEach((node: { id: any; })=>{
        ListId.push(node.id)
      });
      let data = {
        ListId: ListId,
        Status: 2,
        RefuseReason: this.refuseReason
      }
      this.reportConfirmService.updateListStatusReportConfirm(this.extraCode, this.extraSubCode, data).subscribe(rs=>{
        let result = rs as ApiReturnModel;
        if(result.code == 0){
          this.toast.success(this.translate.instant("enterprise-report-form-reject-success"));
          this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey,this.page);
          this.actionModal.close();
          this.refuseModal.close();
        }else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  }

  delete(id:string){
    let data = {
      ListId: [id],
      Status: 2
    }
    this.reportConfirmService.deleteReportConfirm(this.extraCode, this.extraSubCode, data).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.toast.success(this.translate.instant("enterprise-report-form-delete-success"));
        this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey,this.page);
        this.actionModal.close();
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  openDetail(post:any){
    this.detailModal.open(post, this.headerDetail);
  }

  openEdit(post:any){
    this.updateModal.open(post,this.objField)
  }

  openDelete(id:string){
    this.title = "enterprise-report-form-delete-title";
    this.subTitle = "enterprise-report-form-delete-subtitle";
    this.modalType = "delete";
    let data = {
      type: "delete",
      id: id
    }
    this.actionModal.open(data);
  }

  openAcceptModal(){
    this.title = "enterprise-report-form-accept-title";
    this.subTitle = "enterprise-report-form-accept-subtitle";
    this.modalType = "update";
    let data = {
      type: 'acceptlist',
    }
    this.actionModal.open(data);
    
  }

  openRefuseModal(){
    this.rejectMode = 'rejectlist';
    this.refuseModal.open();
  }

  openRefuseConfirmModal($event){
    this.title = 'enterprise-report-form-reject-title';
    this.subTitle = this.rejectMode == 'rejectlist' ? 
      ($event.refuseReason ? 'enterprise-report-form-rejectlist-subtitle' : 'enterprise-report-form-rejectlist-noreason-subtitle')
      : ($event.refuseReason ? 'enterprise-report-form-reject-subtitle' : 'enterprise-report-form-reject-noreason-subtitle');
    this.modalType = "update";
    this.refuseReason = $event.refuseReason;
    let data = {
      type: this.rejectMode
    }
    this.actionModal.open(data);
  }

  submit($event){
    if($event.type == 'delete'){
      this.delete($event.id);
    }else if($event.type == 'acceptlist'){
      this.acceptList();
    }else if($event.type == 'reject'){
      this.reject();
    }
    else if($event.type == 'rejectlist'){
      this.rejectList();
    }
  }

  onActionSuccess($event:any){
    this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey,this.page);
  }
}

import { Component, OnInit, ViewChild } from '@angular/core';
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
  objField:any[] = [];
  header: any[] = [];
  headerDetail:any[] = [];
  notShowingFieldHeader: string[] = ["id", "updatedat","objectid", 'status'];
  notShowingFieldHeaderDetail: string[] = ["id", "updatedat","objectid"];
  dateFormat:string[] = ["statusupdat", "updatedat", "createdat", "certexpdate", "certissueddate", "certexpdate", "certissueddate", "time", "endingdate", "startingdate", "startingdate"]
  //modal
  postDetail:any;
  title: string;
  subTitle: string;
  modalType: string;
  @ViewChild(ConfirmModalComponent) actionModal;
  @ViewChild(DetailComponent) detailModal;
  @ViewChild(UpdateComponent) updateModal;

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
    this.reportConfirmService.getReportConfirm(extraCode,extraSubCode, searchKey, page, 0).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.showDataPost = result.data.content;
        this.customData();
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
        console.log(result.data);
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
    this.objField.forEach(element => {
      element.code = Basic.lowercaseFirstLetter(element.code);
    });
    this.header =  this.objField.filter(e => !this.notShowingFieldHeader.includes(e.code.toLowerCase()));
    this.headerDetail = this.objField.filter(e => !this.notShowingFieldHeaderDetail.includes(e.code.toLowerCase())  );
  }
  customData(){
      for (let i = 0; i < this.showDataPost.length; i++){
        let objectData = Object.keys(this.showDataPost[i]);
        for (let key of objectData){
          let a = this.dateFormat.filter(item => item == key.toLowerCase());
          if (a.length > 0) {
            this.showDataPost[i][key] = this.formatDateToDDMMYYY(this.showDataPost[i][key])
          }
        }
      }

    //   for(var e in element){
    //     if(typeof element[e] === 'object' && element[e] !== null && !Array.isArray(element[e]) && e.toLowerCase() != 'status'){
    //       element[e] =  element[e].name;
    //     }
    //     if(e.toLowerCase() == 'status'){
    //       element[e] =  element[e].code;
    //     }
    //     let a = this.dateFormat.filter(item => item.toLowerCase() == e.toLowerCase())
    //     if (a.length > 0) {
    //       element[e] = this.formatDateToDDMMYYY(element[e])
    //     }
    //   }
    // });
  }

  formatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");
    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate
  }

  returnData(row, item){
    let obj = row[item.code];
    if(Array.isArray(obj)){
      if(obj.length > 0){
        return `${obj[0].name} <br/> ${obj[0].name} `
      }
    }
    if (obj instanceof Object) {
      return obj.name;
    }
    return obj;     
  }

  formatDate(date: string){
    return Basic.formatDateTime(date);
  }
                     
  back() {
    this.basicService.backToPreviousPage(`report-form/confirmation`);
  }


  // CRUD
  accept(post:any){
    let data = {
      ListId: [post.id],
      Status: 0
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
  }

  acceptList(){
    if(this.selectedNodes.length > 0){
      let ListId = []
      this.selectedNodes.forEach((node: { id: any; })=>{
        ListId.push(node.id)
      });
      let data = {
        ListId: ListId,
        Status: 0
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

  openAcceptList(){
    this.title = "enterprise-report-form-accept-title";
    this.subTitle = "enterprise-report-form-accept-subtitle";
    this.modalType = "update";
    let data = {
      type: 'acceptlist',
    }
    this.actionModal.open(data);
  }

  submit($event){
    if($event.type == 'delete'){
      this.delete($event.id);
    }else if($event.type == 'acceptlist'){
      this.acceptList();
    }
  }

  onActionSuccess($event:any){
    this.getPostByCode(this.extraCode,this.extraSubCode, this.searchKey,this.page);
  }
}

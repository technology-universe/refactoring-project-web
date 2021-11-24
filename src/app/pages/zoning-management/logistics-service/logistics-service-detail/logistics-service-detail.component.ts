
import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { LogisticsServiceDetailCreateComponent } from './logistics-service-detail-create/logistics-service-detail-create.component';
import { LogisticDetailModel } from '../../shared/models/logistic.model';
import { LogisticDetailService } from '../../shared/services/logistic-detail.service';
import { LogisticsServiceDetailDetailComponent } from './logistics-service-detail-detail/logistics-service-detail-detail.component';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'logistics-service-detail',
  templateUrl: './logistics-service-detail.component.html',
  styleUrls: ['./logistics-service-detail.component.scss']
})
export class LogisticsServiceDetailComponent implements OnInit {

  /********************************
   **Component hiển thị giao diện**
   ********************************/
   @ViewChild(LogisticsServiceDetailCreateComponent) _marketDetailCreate;
   @ViewChild(ConfirmModalComponent) deleteModal;
   @ViewChild(LogisticsServiceDetailDetailComponent) _detailComponent
 
   @Input() marketCode: string;
   @Input() typeMarket: string;
   @Input() numOfMarketDetail: string;
   @Output() onClose = new EventEmitter<object>();
   @Output() choseLocationIndCltDet = new EventEmitter<object>();
 
   //#region variable constant
   listMarketDetail: LogisticDetailModel[] = [];
 
   page: number = 1;
   pageSize: number = 10;
 
   searchKey: string = "";
   sortBy: string = 'code';
   sortOrder: string = 'asc';
 
   scrollbarConfig: PerfectScrollbarConfigInterface = {};
   isHidden: boolean = true;
   isShowCreate: boolean = false;
   isShowDetail: boolean = false;
   isShowIndCltDetailCreate: boolean = false;
   actionFormGroup: FormGroup;
 
   title: string;
   subTitle: string;
   modalType: string;
 
   marketId: string;
   isCreatePage: boolean;
   //#endregion
 
   constructor(public toast: ToastrService, public translate: TranslateService, public stageService: StageService,
     public activatedRoute: ActivatedRoute,
     private marketDetailService: LogisticDetailService, private authService: AuthService) {
     this.activatedRoute.queryParams.subscribe(data => {
       this.page = data.page ? parseInt(data.page) : 1;
       // this.searchKey = data.searchKey ? data.searchKey : this.marketCode;
       this.sortOrder = data.sort ? data.sort : "asc";
       this.sortBy = data.sortBy ? data.sortBy : "code";
     })
   }
 
   ngOnInit(): void {
   }
 
   //#region load data & crud data
   searchData(sortBy: string, sortOrder: string, searchKey: string, type?: string) {
     try {
       // lấy danh sách phân bổ quy hoạch ở đây
       this.marketDetailService.getList(sortBy, sortOrder, searchKey, '', '').subscribe(rs => {
         let result = rs as ApiReturnModel;
         if (result.code == 0) {
           this.listMarketDetail = result.data;
           // console.log({listMarketDetail: this.listMarketDetail})
           this.listMarketDetail = this.listMarketDetail.filter(item => item.logisticsServiceCode == this.marketCode);
         } else {
           if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
         }
       }, error => {
         this.toast.error(error.statusText);
       });
     } catch (error) {
       this.toast.error(error.statusText);
     }
   }
 
   search($event) {
     this.page = 1
     this.searchKey = $event['search_string']
     this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMarket);
   }
 
   delete(id: string) {
     this.title = "zoning-management-market-det-confirmdelete_title";
     this.subTitle = "zoning-management-market-det-confirmdelete_subtitle";
     this.modalType = "delete";
     this.deleteModal.open(id);
   }
 
   submit($event) {
     this.deleteModal.close();
     try {
       this.marketDetailService.delete($event).subscribe(rs => {
         let result = rs as ApiReturnModel;
         if (result.code == 0) {
           this.toast.success(this.translate.instant('zoning-management-market-det-delete-success'));
           this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMarket);
         } else {
           if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
         }
       }, error => {
         this.toast.error(error.statusText);
       })
     } catch (error) {
       this.toast.error(error.statusText);
     }
   }
   //#endregion
 
   //#region event emitter
   open() {
     this.isHidden = false;
     if (this.marketCode !== "") {
       this.isCreatePage = false;
       this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMarket);
     } else {
       this.isCreatePage = true;
     }
   }
 
   close() {
     this.isHidden = true;
     this.onClose.emit();
   }
 
   back() {
     this.close();
   }
 
   choseLocation() {
     this.choseLocationIndCltDet.emit();
     this.isHidden = true;
   }
 
   unHide() {
     this.isHidden = false;
     this._marketDetailCreate.unHide();
   }
   //#endregion
 
   //#region industrial cluster detail create
   openMarketDetailCreate(marketDetId: string, isEdit: number) {
     // if (marketDetId == '' && isEdit == 1) {
     //   let parent = this.numOfMarketDetail
     //   let child = this.listMarketDetail.length
     //   if (parent == null || parent == '') {
     //     // DO NOTHING
     //   }
     //   else {
     //     let numParent = Number(parent)
     //     if (child < numParent) {
     //       // DO NOTHING
     //     }
     //     else {
     //       return this.toast.error(this.translate.instant('zoning-management-det-create-invalid'))
     //     }
     //   }
     // }
     if (!this.isShowIndCltDetailCreate) {
       this._marketDetailCreate.marketCode = this.marketCode;
       this._marketDetailCreate.typeMarket = this.typeMarket;
 
       this.marketId = marketDetId;
       this._marketDetailCreate.marketId = this.marketId;
       this._marketDetailCreate.open();
       this.isShowIndCltDetailCreate = !this.isShowIndCltDetailCreate;
     }
     else this._marketDetailCreate.close();
   }
 
   closeMarketDetailCreate() {
     this.typeMarket = this._marketDetailCreate.typeMarket;
     this.marketCode = this._marketDetailCreate.marketCode;
     this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMarket);
     this.isShowIndCltDetailCreate = false;
   }
   //#endregion
 
   openDetailComponent(id: string) {
     this._detailComponent.marketDetailId = id;
     this._detailComponent.marketCode = this.marketCode;
     this._detailComponent.typeMarket = this.typeMarket;
     this._detailComponent.open();
   }
 
   closeDetailComponent() {
     this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMarket);
   }

}

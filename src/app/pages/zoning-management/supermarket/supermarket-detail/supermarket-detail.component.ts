import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { IndustrialClusterDetailModel } from '../../shared/models/industrial-clusters-detail.model';
import { SupermarketDetailCreateComponent } from './supermarket-detail-create/supermarket-detail-create.component';
// import { SupermarketCreateComponent } from '../supermarket-create/supermarket-create.component';
import { IndustrialClustersDetailService } from '../../shared/services/industrial-clusters-detail.service';
import { SupermarketCreateComponent } from '../supermarket-create/supermarket-create.component';
import { SupermarketDetailModel } from '../../shared/models/supermarket.model';
import { SupermarketDetailService } from '../../shared/services/supermarket-detail.service';
import { SupermarketDetailDetailComponent } from './supermarket-detail-detail/supermarket-detail-detail.component';

@Component({
  selector: 'supermarket-detail',
  templateUrl: './supermarket-detail.component.html',
  styleUrls: ['./supermarket-detail.component.scss']
})
export class SupermarketDetailComponent implements OnInit {

  /********************************
  **Component hiển thị giao diện**
  ********************************/
  @ViewChild(SupermarketDetailCreateComponent) _supermarketDetailCreate;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(SupermarketDetailDetailComponent) _detailComponent

  @Input() supermarketCode: string;
  @Input() typeSupermarket: string;
  @Input() numOfSupermarketDetail: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  //#region variable constant
  listSupermarketDetail: SupermarketDetailModel[] = [];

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

  supermarketId: string;
  isCreatePage: boolean;
  //#endregion

  constructor(public toast: ToastrService, public translate: TranslateService, public stageService: StageService,
    public activatedRoute: ActivatedRoute,
    private supermarketDetailService: SupermarketDetailService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      // this.searchKey = data.searchKey ? data.searchKey : this.supermarketCode;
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
      this.supermarketDetailService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listSupermarketDetail = result.data;
          this.listSupermarketDetail = this.listSupermarketDetail.filter(item => item.typeDetail.code === type
                                               && item.superMarketCode == this.supermarketCode);
        } else {
          this.toast.error(result.message);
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
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeSupermarket);
  }

  delete(id: string) {
    this.title = "zoning-management-supermarket-det-confirmdelete_title";
    this.subTitle = "zoning-management-supermarket-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.supermarketDetailService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-supermarket-delete-success'));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeSupermarket);
        } else {
          this.toast.error(result.message);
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
    if (this.supermarketCode !== "") {
      this.isCreatePage = false;
      this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeSupermarket);
    } else {
      this.isCreatePage = true;
    }
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }

  back() {
    this.close()
  }

  choseLocation() {
    this.choseLocationIndCltDet.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._supermarketDetailCreate.unHide();
  }
  //#endregion

  //#region industrial cluster detail create
  openSupermarketDetailCreate(supermarketDetId: string, isEdit: number) {
    // if (supermarketDetId == '' && isEdit == 1) {
    //   let parent = this.numOfSupermarketDetail
    //   let child = this.listSupermarketDetail.length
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
      this._supermarketDetailCreate.supermarketCode = this.supermarketCode;
      this._supermarketDetailCreate.typeSupermarket = this.typeSupermarket;

      this.supermarketId = supermarketDetId;
      this._supermarketDetailCreate.supermarketId = this.supermarketId;
      this._supermarketDetailCreate.open();
      this.isShowIndCltDetailCreate = !this.isShowIndCltDetailCreate;
    }
    else this._supermarketDetailCreate.close();
  }

  closeSupermarketDetailCreate() {
    this.typeSupermarket = this._supermarketDetailCreate.typeSupermarket
    this.supermarketCode = this._supermarketDetailCreate.supermarketCode

    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeSupermarket);
    this.isShowIndCltDetailCreate = false;
  }
  //#endregion

  openDetailComponent(id: string) {
    this._detailComponent.supermarketDetailId = id
    this._detailComponent.supermarketCode = this.supermarketCode
    this._detailComponent.typeSupermarket = this.typeSupermarket;
    this._detailComponent.open()    
  }

  closeDetailComponent() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeSupermarket);
  }
}

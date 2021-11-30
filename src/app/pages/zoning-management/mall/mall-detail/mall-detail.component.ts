import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { MallDetailCreateComponent } from './mall-detail-create/mall-detail-create.component';
import { MallDetailService } from '../../shared/services/mall-detail.service';
import { MallDetailModel } from '../../shared/models/mall.model';
import { MallDetailDetailComponent } from './mall-detail-detail/mall-detail-detail.component';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'mall-detail',
  templateUrl: './mall-detail.component.html',
  styleUrls: ['./mall-detail.component.scss']
})
export class MallDetailComponent implements OnInit {

  /********************************
  **Component hiển thị giao diện**
  ********************************/
  @ViewChild(MallDetailCreateComponent) _mallDetailCreate;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(MallDetailDetailComponent) _detailComponent

  @Input() mallCode: string;
  @Input() typeMall: string;
  @Input() numOfMallDetail: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  //#region variable constant
  listMallDetail: MallDetailModel[] = [];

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

  mallId: string;
  isCreatePage: boolean;
  //#endregion

  constructor(public toast: ToastrService, public translate: TranslateService, public stageService: StageService,
    public activatedRoute: ActivatedRoute,
    private mallDetailService: MallDetailService, private authService: AuthService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      // this.searchKey = data.searchKey ? data.searchKey : this.mallCode;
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
      this.mallDetailService.getList(sortBy, sortOrder, searchKey, '', '').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listMallDetail = result.data;
          // console.log({
          //   listMallDetail: this.listMallDetail,
          //   type: type,
          //   mallCode: this.mallCode
          // });
          this.listMallDetail = this.listMallDetail.filter(item => item.typeDetail.code === type && item.mallCode == this.mallCode);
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
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMall);
  }

  delete(id: string) {
    this.title = "zoning-management-mall-det-confirmdelete_title";
    this.subTitle = "zoning-management-mall-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.mallDetailService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-mall-det-delete-success'));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMall);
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
    if (this.mallCode !== "") {
      this.isCreatePage = false;
      this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMall);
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
    this._mallDetailCreate.unHide();
  }
  //#endregion

  //#region industrial cluster detail create
  openMallDetailCreate(mallDetId: string, isEdit: number) {
    // if (mallDetId == '' && isEdit == 1) {
    //   let parent = this.numOfMallDetail
    //   let child = this.listMallDetail.length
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
      this._mallDetailCreate.mallCode = this.mallCode;
      this._mallDetailCreate.typeMall = this.typeMall;

      this.mallId = mallDetId;
      this._mallDetailCreate.mallId = this.mallId;
      this._mallDetailCreate.open();
      this.isShowIndCltDetailCreate = !this.isShowIndCltDetailCreate;
    }
    else this._mallDetailCreate.close();
  }

  closeMallDetailCreate() {
    this.typeMall = this._mallDetailCreate.typeMall;
    this.mallCode = this._mallDetailCreate.mallCode;
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMall);
    this.isShowIndCltDetailCreate = false;
  }
  //#endregion

  openDetailComponent(id: string) {
    this._detailComponent.mallDetailId = id
    this._detailComponent.mallCode = this.mallCode
    this._detailComponent.typeMall = this.typeMall;
    this._detailComponent.open()
  }

  closeDetailComponent() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeMall);
  }
}

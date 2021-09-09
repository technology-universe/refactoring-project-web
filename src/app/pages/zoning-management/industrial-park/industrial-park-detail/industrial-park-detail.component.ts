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
import { IndustrialParkCreateComponent } from '../industrial-park-create/industrial-park-create.component';
import { IndustrialParkDetailCreateComponent } from './industrial-park-detail-create/industrial-park-detail-create.component'; 
import { IndustrialClustersDetailService } from '../../shared/services/industrial-clusters-detail.service';

@Component({
  selector: 'industrial-park-detail',
  templateUrl: './industrial-park-detail.component.html',
  styleUrls: ['./industrial-park-detail.component.scss']
})
export class IndustrialParkDetailComponent implements OnInit {
/********************************
  **Component hiển thị danh sách thông tin quy hoạch CCN**
  ********************************/
  // @ViewChild(IndustrialParkCreateComponent) _industrialParkCreate _industrialClusterCreate;
  @ViewChild(IndustrialParkDetailCreateComponent) _industrialParkDetailCreate;
  @ViewChild(ConfirmModalComponent) deleteModal;

  @Input() industrialClusterCode: string;
  @Input() typeIndClt: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  //#region variable constant
  listIndustrialClustersDetail: IndustrialClusterDetailModel[] = [];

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

  indCltDetId: string;
  isCreatePage: boolean;
  //#endregion

  constructor(public toast: ToastrService, public translate: TranslateService, public stageService: StageService,
    public activatedRoute: ActivatedRoute,
    private industrialClustersDetailService: IndustrialClustersDetailService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      // this.searchKey = data.searchKey ? data.searchKey : this.industrialClusterCode;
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
      this.industrialClustersDetailService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listIndustrialClustersDetail = result.data;
          this.listIndustrialClustersDetail = this.listIndustrialClustersDetail.filter(item => item.type.code === type);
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
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndClt);
  }

  // edit(id: string) {
  //   this.industrialClustersDetailService.planningId = id
  //   this.openCreate()
  // }

  delete(id: string) {
    this.title = "zoning-management-ind-clt-det-confirmdelete_title";
    this.subTitle = "zoning-management-ind-clt-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.industrialClustersDetailService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-ind-cluster-delete-success'));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndClt);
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
    if (this.industrialClusterCode !== "") {
      this.isCreatePage = false;
      this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndClt);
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
    this._industrialParkDetailCreate.unHide();
  }
  //#endregion

  //#region industrial cluster detail create
  openIndustrialClusterDetailCreate(indCltDelId: string, isEdit: number) {
    if (!this.isShowIndCltDetailCreate) {
      this._industrialParkDetailCreate.industrialClusterCode = this.industrialClusterCode;
      this._industrialParkDetailCreate.typeIndClt = this.typeIndClt;

      this.indCltDetId = indCltDelId;
      this._industrialParkDetailCreate.indCltDetId = this.indCltDetId;
      this._industrialParkDetailCreate.open();
      this.isShowIndCltDetailCreate = !this.isShowIndCltDetailCreate;
    }
    else this._industrialParkDetailCreate.close();
  }

  closeIndustrialClusterDetailCreate() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndClt);
    this.isShowIndCltDetailCreate = false;
  }
  //#endregion

}

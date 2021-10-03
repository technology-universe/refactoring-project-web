import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { IndustrialParkDetailCreateComponent } from './industrial-park-detail-create/industrial-park-detail-create.component';
import { IndustrialParkCreateComponent } from '../industrial-park-create/industrial-park-create.component';
import { DetailParkDetailComponent } from './detail-detail/detail-detail.component';
import { IndustrialParkDetailService } from '../../shared/services/industrial-park-detail.service';
import { IndustrialParkDetailModel } from '../../shared/models/industrial-park-detail.model';

@Component({
  selector: 'industrial-park-detail',
  templateUrl: './industrial-park-detail.component.html',
  styleUrls: ['./industrial-park-detail.component.scss']
})
export class IndustrialParkDetailComponent implements OnInit {
  /********************************
  **Component hiển thị giao diện**
  ********************************/
  @ViewChild(IndustrialParkCreateComponent) _industrialParkCreate;
  @ViewChild(IndustrialParkDetailCreateComponent) _industrialParkDetailCreateComponent;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(DetailParkDetailComponent) _detailComponent

  @Input() industrialParkCode: string;
  @Input() typeIndPark: string;
  @Input() numOfIndParkDetail: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndParkDet = new EventEmitter<object>();

  //#region variable constant
  listIndustrialParksDetail: IndustrialParkDetailModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = 'code';
  sortOrder: string = 'asc';

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  isHidden: boolean = true;
  isShowCreate: boolean = false;
  isShowDetail: boolean = false;
  isShowIndParkDetailCreate: boolean = false;
  actionFormGroup: FormGroup;

  title: string;
  subTitle: string;
  modalType: string;

  indParkDetId: string;
  isCreatePage: boolean;
  //#endregion

  constructor(public toast: ToastrService, public translate: TranslateService, public stageService: StageService,
    public activatedRoute: ActivatedRoute,
    private industrialParksDetailService: IndustrialParkDetailService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      // this.searchKey = data.searchKey ? data.searchKey : this.industrialParkCode;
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
      this.industrialParksDetailService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listIndustrialParksDetail = result.data;
          this.listIndustrialParksDetail = this.listIndustrialParksDetail.filter(item => item.type.code === type
                                                                                      && item.industrialParksCode == this.industrialParkCode);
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
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndPark);
  }

  // edit(id: string) {
  //   this.industrialParksDetailService.planningId = id
  //   this.openCreate()
  // }

  delete(id: string) {
    this.title = "zoning-management-ind-park-det-confirmdelete_title";
    this.subTitle = "zoning-management-ind-park-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.industrialParksDetailService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-ind-park-delete-success'));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndPark);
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
    if (this.industrialParkCode !== "") {
      this.isCreatePage = false;
      this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndPark);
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
    this.choseLocationIndParkDet.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._industrialParkDetailCreateComponent.indParkDetId = this.industrialParksDetailService.detailId
    this._industrialParkDetailCreateComponent.unHide();
  }
  //#endregion

  //#region industrial park detail create
  openIndustrialParkDetailCreate(indParkDelId: string, isEdit: number) {
    // 1: no load data (create), 2: load data (create/detail)
    // check constraint
    if (indParkDelId == '' && isEdit == 1) {
      let parent = this.numOfIndParkDetail
      let child = this.listIndustrialParksDetail.length
      if (parent == null || parent == '') {
        // DO NOTHING
      }
      else {
        let numParent = Number(parent)
        if (child < numParent) {
          // DO NOTHING
        }
        else {
          return this.toast.error(this.translate.instant('zoning-management-ind-clt-det-create-invalid'))
        }
      }
    }
    //
    if (!this.isShowIndParkDetailCreate) {
      if (isEdit == 1) {
        this._industrialParkDetailCreateComponent.isShowDetail = true;
      }
      else {
        this._industrialParkDetailCreateComponent.isShowDetail = false;
      }
      this._industrialParkDetailCreateComponent.industrialParkCode = this.industrialParkCode;
      this._industrialParkDetailCreateComponent.typeIndPark = this.typeIndPark;

      this.indParkDetId = indParkDelId;
      this._industrialParkDetailCreateComponent.indParkDetId = this.indParkDetId;
      this._industrialParkDetailCreateComponent.open();
      this.isShowIndParkDetailCreate = !this.isShowIndParkDetailCreate;
    }
    else {
      this._industrialParkDetailCreateComponent.close();
    }
  }

  closeIndustrialParkDetailCreate() {
    this.typeIndPark = this._industrialParkDetailCreateComponent.typeIndPark
    this.industrialParkCode = this._industrialParkDetailCreateComponent.industrialParkCode

    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndPark);
    this.isShowIndParkDetailCreate = false;
  }
  //#endregion

  openDetailComponent(id: string) {
    this._detailComponent.indParkDetailId = id
    this._detailComponent.indParkCode = this.industrialParkCode
    this._detailComponent.typeIndPark = this.typeIndPark;
    this._detailComponent.open()    
  }

  closeDetailComponent() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeIndPark);
  }
}

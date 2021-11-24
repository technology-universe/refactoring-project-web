import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
// import { LpgCreateComponent } from '../lpg-create/lpg-create.component';
import { LpgDetailCreateComponent } from '../lpg-detail/lpg-detail-create/lpg-detail-create.component'
import { LpgDetailModel } from '../../shared/models/lpg.model';
import { LpgDetailService } from '../../shared/services/lpg-detail.service';
import { LpgDetailDetailComponent } from './lpg-detail-detail/lpg-detail-detail.component';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'lpg-detail',
  templateUrl: './lpg-detail.component.html',
  styleUrls: ['./lpg-detail.component.scss']
})
export class LpgDetailComponent implements OnInit {

  /********************************
  **Component hiển thị giao diện**
  ********************************/
  @ViewChild(LpgDetailCreateComponent) _lpgDetailCreate;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(LpgDetailDetailComponent) _detailComponent

  @Input() lpgCode: string;
  @Input() typeLpg: string;
  @Input() numOfLpgDetail: string
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  //#region variable constant
  listLpgDetail: LpgDetailModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = 'code';
  sortOrder: string = 'asc';

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  isHidden: boolean = true;
  isShowCreate: boolean = false;
  isShowDetail: boolean = false;
  isShowLpgDetailCreate: boolean = false;
  actionFormGroup: FormGroup;

  title: string;
  subTitle: string;
  modalType: string;

  lpgDetId: string;
  isCreatePage: boolean;
  //#endregion

  constructor(public toast: ToastrService, public translate: TranslateService, public stageService: StageService,
    public activatedRoute: ActivatedRoute, private authService: AuthService,
    private lpgDetailService: LpgDetailService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      // this.searchKey = data.searchKey ? data.searchKey : this.lpgCode;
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
      this.lpgDetailService.getList(sortBy, sortOrder, searchKey, '', '').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLpgDetail = result.data;
          this.listLpgDetail = this.listLpgDetail.filter(item => item.typeDetail.code === type
            && item.businessLPGCode == this.lpgCode);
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
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeLpg);
  }

  // edit(id: string) {
  //   this.lpgDetailService.planningId = id
  //   this.openCreate()
  // }

  delete(id: string) {
    this.title = "zoning-management-lpg-det-confirmdelete_title";
    this.subTitle = "zoning-management-lpg-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.lpgDetailService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-lpg-det-delete-success'));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeLpg);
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
    if (this.lpgCode !== "") {
      this.isCreatePage = false;
      this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeLpg);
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
    this._lpgDetailCreate.unHide();
  }
  //#endregion

  openLPGDetailCreate(lpgDetId: string, isEdit: number) {
    // if (lpgDetId == '' && isEdit == 1) {
    //   let parent = this.numOfLpgDetail
    //   let child = this.listLpgDetail.length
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

    if (!this.isShowLpgDetailCreate) {
      this._lpgDetailCreate.lpgCode = this.lpgCode;
      this._lpgDetailCreate.typeLpg = this.typeLpg;

      this.lpgDetId = lpgDetId;
      this._lpgDetailCreate.lpgDetId = this.lpgDetId;
      this._lpgDetailCreate.open();
      this.isShowLpgDetailCreate = !this.isShowLpgDetailCreate;
    }
    else this._lpgDetailCreate.close();
  }

  closeLPGDetailCreate() {
    this.typeLpg = this._lpgDetailCreate.typeLpg;
    this.lpgCode = this._lpgDetailCreate.lpgCode;

    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeLpg);
    this.isShowLpgDetailCreate = false;
  }

  openDetailComponent(id: string) {
    this._detailComponent.lpgDetailId = id;
    this._detailComponent.lpgCode = this.lpgCode;
    this._detailComponent.typeLpg = this.typeLpg;
    this._detailComponent.open();
  }

  closeDetailComponent() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typeLpg);
  }

}

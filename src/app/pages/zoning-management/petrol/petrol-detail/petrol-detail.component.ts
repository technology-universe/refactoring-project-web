import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { PetrolDetailCreateComponent } from './petrol-detail-create/petrol-detail-create.component';
import { PetrolDetailModel } from '../../shared/models/petrol.model';
import { PetrolDetailService } from '../../shared/services/petrol-detail.service';
import { PetrolDetailDetailComponent } from './petrol-detail-detail/petrol-detail-detail.component';

@Component({
  selector: 'petrol-detail',
  templateUrl: './petrol-detail.component.html',
  styleUrls: ['./petrol-detail.component.scss']
})
export class PetrolDetailComponent implements OnInit {

   /********************************
  **Component hiển thị giao diện**
  ********************************/
  // @ViewChild(PetrolCreateComponent) _petrolCreateComponent;
  @ViewChild(PetrolDetailCreateComponent) _petrolDetailCreateComponent;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(PetrolDetailDetailComponent) _detailComponent

  @Input() petrolCode: string;
  @Input() typePetrol: string;
  @Input() numOfPetrolDetail: string;

  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  //#region variable constant
  listPetrolDetail: PetrolDetailModel[] = [];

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

  petrolDetId: string;
  isCreatePage: boolean;
  //#endregion

  constructor(public toast: ToastrService, public translate: TranslateService, public stageService: StageService,
    public activatedRoute: ActivatedRoute,
    private petrolDetailService: PetrolDetailService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      // this.searchKey = data.searchKey ? data.searchKey : this.petrolCode;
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
      this.petrolDetailService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPetrolDetail = result.data;
          this.listPetrolDetail = this.listPetrolDetail.filter(item => item.typeDetail.code === type
                                                              && item.petrolsCode == this.petrolCode);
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
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typePetrol);
  }

  delete(id: string) {
    this.title = "zoning-management-petrol-det-confirmdelete_title";
    this.subTitle = "zoning-management-petrol-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.petrolDetailService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-petrol-det-delete-success'));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typePetrol);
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
    if (this.petrolCode !== "") {
      this.isCreatePage = false;
      this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typePetrol);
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
    this._petrolDetailCreateComponent.unHide();
  }
  //#endregion

  //#region industrial cluster detail create
  openPetrolDetailCreate(petrolDetId: string, isEdit: number) {
    if (!this.isShowIndCltDetailCreate) {
      // if (petrolDetId == '' && isEdit == 1) {
      //   let parent = this.numOfPetrolDetail
      //   let child = this.listPetrolDetail.length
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
      this._petrolDetailCreateComponent.petrolCode = this.petrolCode;
      this._petrolDetailCreateComponent.typePetrol = this.typePetrol;

      this.petrolDetId = petrolDetId;
      this._petrolDetailCreateComponent.petrolDetId = this.petrolDetId;
      this._petrolDetailCreateComponent.open();
      this.isShowIndCltDetailCreate = !this.isShowIndCltDetailCreate;
    }
    else this._petrolDetailCreateComponent.close();
  }

  closePetrolDetailCreate() {
    this.typePetrol = this._petrolDetailCreateComponent.typePetrol
    this.petrolCode = this._petrolDetailCreateComponent.petrolCode

    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typePetrol);
    this.isShowIndCltDetailCreate = false;
  }
  //#endregion

  openDetailComponent(id: string) {
    this._detailComponent.petrolDetailId = id
    this._detailComponent.petrolCode = this.petrolCode
    this._detailComponent.typePetrol = this.typePetrol;
    this._detailComponent.open()    
  }

  closeDetailComponent() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.typePetrol);
  }
}

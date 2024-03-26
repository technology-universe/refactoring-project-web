import { Component, OnInit, ViewChild } from '@angular/core';
import { CriteriaConfigService } from '../../shared/services/criteria-config.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ObjTypeModel, CriteriaModel } from '../../shared/models/criteria-config.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateComponent } from './create/create.component';
import { LayerListModel } from '@shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'obj-types-list',
  templateUrl: './obj-types-list.component.html',
  styleUrls: ['./obj-types-list.component.scss']
})
export class ObjTypesListComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listObjTypes: ObjTypeModel[] = [];

  selectedObjClass: LayerListModel;
  selectedCriteria: CriteriaModel;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "name";
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //update & create modal
  @ViewChild(CreateComponent) actionModal;

  isShowLoading: boolean = false;
  constructor(public authService: AuthService, public toast: ToastrService, private translate: TranslateService, private criteriaConfigService: CriteriaConfigService) { }

  ngOnInit(): void {
  }

  subscribeOnChangeObjClass(objClass: LayerListModel){
    this.selectedObjClass = objClass;
    this.selectedCriteria = null;
    this.listObjTypes = [];
  }

  subscribeOnChangeCriteria(data: CriteriaModel){
    this.selectedCriteria = data;
    if (this.selectedCriteria) this.loadData(this.selectedCriteria, this.searchKey, this.sort, this.sortBy)
    // if (data.apiURL.indexOf("ObjType/byObjClass") == -1)
    // {
    //   this.loadData(this.selectedCriteria, this.searchKey, this.sort, this.sortBy);
    //   this.selectedCriteria = null;
    // }
    // else{
    //   this.loadData(this.selectedCriteria, this.searchKey, this.sort, this.sortBy)
    // }
  }

  loadData(data: CriteriaModel, searchKey: string, sort: string, sortBy: string){
    this.listObjTypes = [];
    if (!data.apiURL) return;
    
    this.isShowLoading = true;
    this.criteriaConfigService.getListObjTypeByUrl(data.apiURL, searchKey, sort, sortBy, data.objClassCode, data.objClassSubCode).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listObjTypes = result.data as ObjTypeModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    }) 
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.selectedCriteria, this.searchKey, this.sort, this.sortBy);
  }

  openCreateModal(){
    this.actionModal.open({
      action: "create",
      objClass: this.selectedObjClass,
      creteria: this.selectedCriteria,
      id: ""
    })
  }

  openUpdateModal(id: string){
    this.actionModal.open({
      action: "update",
      objClass: this.selectedObjClass,
      creteria: this.selectedCriteria,
      id: id
    })
  }

  openDeleteModal(id: string){
    this.title = "criteria_config-objtype_delete_title";
    this.subTitle = "criteria_config-objtype_delete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  delete($event){
    let id = $event;
    this.criteriaConfigService.deleteObjType(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("criteria_config-objtype_delete_success"));
        this.deleteModal.close();
        this.loadData(this.selectedCriteria, this.searchKey, this.sort, this.sortBy);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onActionCompleted(){
    this.loadData(this.selectedCriteria, this.searchKey, this.sort, this.sortBy);
  }

  isAllowCRUD() {
    return this.selectedCriteria?.apiURL?.startsWith("{CatApiURL}/ObjType/byObjClass/");
  }
}

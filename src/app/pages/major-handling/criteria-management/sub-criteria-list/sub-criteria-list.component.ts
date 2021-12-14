import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AdmstrProcedSectorModel, CriteriaEvent, CriteriaModel } from '../../shared/models/bp.model';
import { BPService } from '../../shared/services/bp.service';
import { CreateComponent } from '../create/create.component';

@Component({
  selector: 'sub-criteria-list',
  templateUrl: './sub-criteria-list.component.html',
  styleUrls: ['./sub-criteria-list.component.scss']
})
export class SubCriteriaListComponent implements OnInit {

  listCriteriaChildren: CriteriaModel[] = [];

  selectedProcedSector: AdmstrProcedSectorModel;
  parentCriteria: CriteriaEvent;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sortOrder: string = "asc";
  sortBy: string = "name";
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //update & create modal
  @ViewChild(CreateComponent) actionModal;

  isShowLoading: boolean = false;
  constructor(public authService: AuthService, public toast: ToastrService, 
    private translate: TranslateService, private bpService: BPService) { }

  ngOnInit(): void {
  }

  subscribeOnChangeProcedSector(procedSector: AdmstrProcedSectorModel){
    this.selectedProcedSector = procedSector;
    this.parentCriteria = null;
    this.listCriteriaChildren = [];
  }

  subscribeOnChangeCriteria(data: CriteriaEvent){
    if (data == null) {
      this.listCriteriaChildren = []
    }
    this.parentCriteria = data;
    if (this.parentCriteria) this.loadData(this.parentCriteria, this.searchKey)
  }

  loadData(data: CriteriaEvent, searchKey: string){
    try {
      this.isShowLoading = true;
      this.bpService.listCriterias(this.sortBy, this.sortOrder, searchKey, data.criteria.admstrProcedSector.id, data.criteria.id).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listCriteriaChildren = result.data as CriteriaModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.parentCriteria, this.searchKey)
  }

  openCreateModal(){
    this.actionModal.open({
      procedSectorId: this.selectedProcedSector.id,
      actionType: "create",
      parentCriteria: this.parentCriteria.criteria
    });
  }

  openUpdateModal(id: string){
    this.actionModal.open({
      id: id,
      procedSectorId: this.selectedProcedSector.id,
      actionType: "update",
      parentCriteria: this.parentCriteria.criteria
    });
  }

  openDeleteModal(id: string){
    this.title = "busi-proc-criteria-delete-title";
    this.subTitle = "busi-proc-criteria-delete-subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  delete($event){
    let id = $event;
    try {
      this.bpService.deleteCriteria(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("busi-proc-criteria-delete-success"));
          this.deleteModal.close();
          this.loadData(this.parentCriteria, this.searchKey)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onActionCompleted(){
    this.loadData(this.parentCriteria, this.searchKey)
  }
}

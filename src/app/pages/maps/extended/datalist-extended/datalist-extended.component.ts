import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Inspection } from '../shared/models/extended-management.model';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';
import { ExtendedManagementService } from '../shared/services/extended-management.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
@Component({
  selector: 'datalist-extended',
  templateUrl: './datalist-extended.component.html',
  styleUrls: ['./datalist-extended.component.scss']
})
export class DatalistExtendedComponent implements OnInit {
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(NotifyModalComponent) notifyModal;
  constructor(private router: Router, private extMgntService: ExtendedManagementService,
    public authService: AuthService,
    private toast: ToastrService,
    private translate: TranslateService) { }

  // Delete Modal
  public title: string;
  public subTitle: string;
  public modalType: string;

  //
  public layerCode: string = "";
  public layerSubCode: string = "";

  public page: number = 1;
  public pageSize: number = 10;
  public numItem: number = 0;
  public sort: string = "asc";
  public sortBy: string = "code";
  public searchKey: string = "";
  public listData: any = [];
  ngOnInit(): void {
    // this.getListData('Inspection', null, this.page, this.sort, this.sortBy, this.searchKey);
  }
  search($event) {

  }
  changePage($event) {
    this.page = $event as number;
    this.getListData(this.layerCode, this.layerSubCode, this.page, this.sort, this.sortBy, this.searchKey);
  }
  create() {
    this.router.navigate([`data-management/extended/${"Inspection"}/create`]);
  }
  detail(id: string) {
    this.router.navigate(["data-management/extended/detail"],
      { queryParams: { code: this.layerCode, subCode: this.layerSubCode, id: id } });
  }
  update(id: string) {
    this.router.navigate([`data-management/extended/${"Inspection"}/update/${id}`]);
  }
  delete(id: string) {
    this.title = "extended-management-delete-title";
    this.subTitle = "extended-management-delete-confirm";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }
  submit(event) {
    this.deleteModal.close();
    try {
      this.extMgntService.deleteData(this.layerCode, this.layerSubCode, event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('mail-delete_success'));
          this.getListData(this.layerCode, this.layerSubCode, this.page, this.sort, this.sortBy, this.searchKey);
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
  getListData(layerCode: string, layerSubCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    try {
      this.extMgntService.getListPagingEnterprises(layerCode, layerSubCode, page, sort, sortBy, searchKey)
        .subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listData = result.data.content;
            this.numItem = result.data.totalElements;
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
  subscribeFromSelectionExtended(data: ObjClassEvent) {
    this.layerCode = data.objClass.code;
    this.layerSubCode = data.objClass.subCode;
    this.getListData(this.layerCode, this.layerSubCode, this.page, this.sort, this.sortBy, this.searchKey);
  }
}

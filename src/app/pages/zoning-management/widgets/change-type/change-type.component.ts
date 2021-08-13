import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ProdEqptPetrolService } from '@app/pages/category/shared/services/prod-eqpt-petrol.service';
import { ProdEqptPetrolModel } from '@app/pages/category/shared/models/pro-eqpt-petrol.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';


@Component({
  selector: 'change-type',
  templateUrl: './change-type.component.html',
  styleUrls: ['./change-type.component.scss']
})
export class ChangeTypeComponent implements OnInit {
  /********************************
     **Component hiển thị giao diện**
     **popup giao diện quản lý dạng danh sách cho phân hệ quy hoạch*****
     ********************************/

  @Output() onClose = new EventEmitter<object>();

  allProdEqptPetrol: ProdEqptPetrolModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = 'asc';

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  isHiddenLayerList: boolean = true;

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  
  constructor(private router: Router, private prodEqptPetrolService: ProdEqptPetrolService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

  ngOnInit(): void {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey)
  }

  searchData(sortBy: string, sortOrder: string, searchKey: string) {
    try {
      this.prodEqptPetrolService.search(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allProdEqptPetrol = result.data;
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

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
  }

  create() {
    this.routerService.navigate(['category/industry-and-trade/15/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['category/industry-and-trade/15/update', id], { queryParams: {} });
  }

  delete(id: string){
    this.title = "category-prod-eqpt-petrol-confirmdelete_title";
    this.subTitle = "category-prod-eqpt-petrol-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event){
    try {
      this.prodEqptPetrolService.delete($event).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
              this.toast.success(this.translate.instant("delete-success"));
              this.searchData(this.sortBy, this.sortOrder, this.searchKey)
          } else {
              this.toast.error(result.message);
          }
      }, error => {
          this.toast.error(error.statusText);
      })
  } catch (error) {
      this.toast.error(error.statusText);
  }

  this.deleteModal.close()
  }

  //#region event emitter
  open() {
    this.isHiddenLayerList = false;
  }

  close() {
    this.isHiddenLayerList = true;
    this.onClose.emit();
  }

}

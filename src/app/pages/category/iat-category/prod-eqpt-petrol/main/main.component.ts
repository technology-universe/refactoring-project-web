import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ProdEqptPetrolService } from '../../../shared/services/prod-eqpt-petrol.service';
import { ProdEqptPetrolModel } from '../../../shared/models/pro-eqpt-petrol.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { AuthService } from '@app/core/services/auth/auth.service';


@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  allProdEqptPetrol: ProdEqptPetrolModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = 'asc';

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  objClass: string = 'ProdEqptPetrol'

  constructor(public authService: AuthService, private router: Router, private prodEqptPetrolService: ProdEqptPetrolService,
     public toast: ToastrService, private routerService: Router, 
     public translate: TranslateService, private hideCateSvc: HideCategoryService) { }

  ngOnInit(): void {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey)
  }

  searchData(sortBy: string, sortOrder: string, searchKey: string) {
    try {
      this.prodEqptPetrolService.getListShow(this.prodEqptPetrolService.userId, sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allProdEqptPetrol = result.data;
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

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    this.searchKey = encodeURIComponent(this.searchKey)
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
              if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
      }, error => {
          this.toast.error(error.statusText);
      })
  } catch (error) {
      this.toast.error(error.statusText);
  }

  this.deleteModal.close()
  }

  hide() {
    this.routerService.navigate(['category/industry-and-trade/15/hide'], { queryParams: {} });
  }

  toggleHide(id: any) {
    let listHide = []
    let reqObjectData = {
      userId: this.hideCateSvc.userId,
      objectId: id,
      objClass: this.objClass
    }
    listHide.push(reqObjectData)

    // tạo mới
    this.hideCateSvc.create(listHide).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("hide-success"));
        this.searchData(this.sortBy, this.sortOrder, this.searchKey)
      }
      else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    })
  }
}

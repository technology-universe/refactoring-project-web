import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PriceStabilizedGoodService } from '../../../shared/services/price-stabilized-good.service';
import { PriceStabilizedGoodModel } from '../../../shared/models/price-stabilized-good.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  allPriceStabilizedGoods: PriceStabilizedGoodModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = '';

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  
  constructor(private router: Router, private PriceStabilizedGoodService: PriceStabilizedGoodService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.PriceStabilizedGoodService.getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allPriceStabilizedGoods = result.data;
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

  searchData(sortOrder: string, sortBy: string, searchKey: string) {
    try {
      this.PriceStabilizedGoodService.search(sortOrder, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allPriceStabilizedGoods = result.data;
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
    this.searchData(this.sortOrder, this.sortBy, this.searchKey);
  }

  create() {
    this.routerService.navigate(['category/industry-and-trade/8/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['category/industry-and-trade/8/update', id], { queryParams: {} });
  }

  delete(id: string){
    this.title = "category-ins-trade-sector-confirmdelete_title";
    this.subTitle = "category-ins-trade-sector-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event){
    try {
      this.PriceStabilizedGoodService.delete($event).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
              this.toast.success(this.translate.instant("delete-success"));
              this.loadData();
          } else {
              this.toast.error(result.message);
          }
      }, error => {
          this.toast.error(error.statusText);
      })
  } catch (error) {
      this.toast.error(error.statusText);
  }

  this.deleteModal.close();
  }
  
}

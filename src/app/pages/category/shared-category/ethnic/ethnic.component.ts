import { Component, OnInit, Input} from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router, ActivatedRoute } from '@angular/router'
import { EthnicModel } from '../../shared/models/ethnic.model';
import { EthnicService } from '../../shared/services/ethnic.service';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';

@Component({
  selector: 'app-ethnic',
  templateUrl: './ethnic.component.html',
  styleUrls: ['./ethnic.component.scss']
})
export class EthnicComponent implements OnInit {

  //pagination
  page: number
  pageSize: number = 10;
  listEthnic: EthnicModel[] = []
  searchKey: string = ""
  sortBy: string = 'code'
  sortOrder: string = 'asc'
  differ: any

  constructor(private router: Router, private service: EthnicService, public toast: ToastrService,
    private basicService: BasicService, public activatedRoute: ActivatedRoute) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sortOrder = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.loadData(this.sortOrder, this.sortBy, this.searchKey);
  }

  getEthnic(sortBy: string, sortOrder: string, searchKey: string) {
    this.service.getEthnic(sortBy, sortOrder, searchKey).subscribe(data => {
      let result = data as ApiReturnModel
      if (result.code === 0) {
        this.listEthnic = result['data']
      }
      else {
        this.toast.error(result.message);
      }
    })
  }

  loadData(sortOrder: string, sortBy: string, searchKey: string) {
    try {
      this.changeUrl();
      this.getEthnic(sortBy, sortOrder, searchKey);
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    this.loadData(this.sortOrder, this.sortBy, this.searchKey);
  }

  // ngOnChanges() {
  //   this.loadData(this.sortOrder, this.sortBy, this.searchKey);
  // }

  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    }, {
      key: "sort",
      value: this.sortOrder
    }, {
      key: "sortBy",
      value: this.sortBy
    }, {
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }

  changePage($event) {
    this.page = $event as number;
    this.changeUrl()
  }
}

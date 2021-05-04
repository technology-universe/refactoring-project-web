import { Component, OnInit, ViewChild, } from '@angular/core';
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
    page: number = 1;
    pageSize: number = 10;
    allEthnic: EthnicModel[] = []
    listEthnic: EthnicModel[] = []
    searchKey: string = ""
    sortBy: string = 'code'
    sortOrder: string = 'asc'
    constructor(private router: Router, private service: EthnicService, public toast: ToastrService,
            private basicService: BasicService, public activatedRoute: ActivatedRoute) 
    {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sortOrder ? data.sortOrder : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
          })
      
     }

    ngOnInit(): void {
        // this.getEthnic(this.sortBy, this.sortOrder, this.searchKey)
        this.loadData(this.page, 'asc', 'code', this.searchKey);

    }

    getEthnic(searchKey: string){
        this.service.getEthnic(searchKey).subscribe(data=>{
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listEthnic = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    loadData(page: number, sort: string, sortBy: string, searchKey: string){
        try {
          this.service.getListPaging(page, sort, sortBy, searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code === 0) {
              this.changeUrl();
              this.getEthnic(searchKey);
              if (result.data.content) this.listEthnic = result.data.content as EthnicModel[];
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
    
    search($event){
        this.page = 1
        this.searchKey = $event.search_string
        // this.getEthnic(this.sortBy, this.sortOrder, this.searchKey)
        this.loadData(this.page, this.sortOrder, this.sortBy, this.searchKey);

    }

    changeUrl(){
        let currentUrl = window.location.pathname;
        let data = [{
          key: "page",
          value: this.page
        },{
          key: "sort",
          value: this.sortOrder
        },{
          key: "sortBy",
          value: this.sortBy
        },{
          key: "searchKey",
          value: this.searchKey
        }] as ChangeURLModel[];
        this.basicService.replaceUrlParams(currentUrl, data);
      }
        
}

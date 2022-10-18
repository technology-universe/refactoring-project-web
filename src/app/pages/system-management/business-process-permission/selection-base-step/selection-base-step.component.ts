import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { BPService } from '@app/pages/major-handling/shared/services/bp.service';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { BasicService } from '@core/services/basic/basic.service';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'selection-base-step',
  templateUrl: './selection-base-step.component.html',
  styleUrls: ['./selection-base-step.component.scss']
})
export class SelectionBaseStepComponent implements OnInit {
  @Output() onSelectedBaseStep = new EventEmitter<BaseStepModel>();

  listBaseSteps: BaseStepModel[] = [];
  totalBaseSteps: number = 0;
  selectedBaseStepId: string = "";
  selectedBaseStep: BaseStepModel;

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "seqNum";

  constructor(private authService: AuthService, 
    public routerService: Router,
    public activatedRoute: ActivatedRoute, public toast: ToastrService, 
    public translate: TranslateService, private bpService: BPService, private basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "asc";
        this.sortBy = data.sortBy ? data.sortBy : "seqNum";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changeUrl(){
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // },{
    //   key: "sort",
    //   value: this.sort
    // },{
    //   key: "sortBy",
    //   value: this.sortBy
    // },{
    //   key: "searchKey",
    //   value: this.searchKey
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.routerService.navigate(
      [],  // Remain on current route
      {
      relativeTo: this.activatedRoute,
      queryParams: {
        page: this.page,
        sort: this.sort,
        sortBy: this.sortBy,
        searchKey: this.searchKey
      },
      queryParamsHandling: 'merge'  // Merge new params with existing params
      })
  }

  loadData(page: number, sort: string, sortBy: string, searchKey: string){
    this.bpService.listPagingBaseSteps(page, sort, sortBy, searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.listBaseSteps = data.content as BaseStepModel[];
        this.totalBaseSteps = data.totalElements;
        // this.listBaseSteps = this.listBaseSteps.filter(item => {
        //   item['code'] != 'DOC_RECEIVE';
        // });
        for (let item of this.listBaseSteps) {
          if (item.code === 'DOC_RECEIVE') {
            this.listBaseSteps = Basic.removeObjByField(this.listBaseSteps, "code", 'DOC_RECEIVE');
            this.totalBaseSteps--;
          }
        }
        
        if (this.listBaseSteps.length > 0) {
          this.onSelect(this.listBaseSteps[0]);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
    this.changeUrl();
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  onSelect(bs: BaseStepModel){
    this.selectedBaseStep = bs;
    this.selectedBaseStepId = bs.id;
    this.onSelectedBaseStep.emit(bs);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }
}

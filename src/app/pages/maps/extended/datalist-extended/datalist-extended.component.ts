import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Inspection } from '../shared/models/extended-management.model';
import { ExtendedManagementService } from '../shared/services/extended-management.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';

@Component({
  selector: 'datalist-extended',
  templateUrl: './datalist-extended.component.html',
  styleUrls: ['./datalist-extended.component.scss']
})
export class DatalistExtendedComponent implements OnInit {

  constructor(private router: Router, private extMgntService: ExtendedManagementService, 
    public authService: AuthService,
    private toast : ToastrService) { }
  
  public page : number = 1;
  public pageSize : number = 10;
  public numItem : number;
  public sort : string;
  public sortBy : string;
  public data : Inspection[] = [
    {
      code: "1",
      name: "TTEST_1",
      type: "Thanh tra",
      time: "2021"
    },
    {
      code: "2",
      name: "TTEST_2",
      type: "Thanh tra",
      time: "2020"
    },
    {
      code: "3",
      type: "Thanh tra",
      time: "2020"
    }
  ];
  public searchKey : string = "";
  public listInspection: any = [];
  ngOnInit(): void {
    this.getListInspection('Inspection', null, this.page, this.sort, this.sortBy, this.searchKey);
  }
  search($event){

  }
  changePage($event) {
    this.page = $event as number;
    console.log(this.page);
    this.getListInspection('Inspection', null, this.page, this.sort, this.sortBy, this.searchKey);
  }
  create(){
  }
  detail(id: string){

  }
  update(id: string){
    this.router.navigate(['inspection/detail']);
  }
  delete(id: string){

  }
  getListInspection(layerCode: string, layerSubCode: string, page: number, sort: string, sortBy: string, searchKey: string){
    try {
      this.extMgntService.getListPagingEnterprises(layerCode, null, this.page, "asc", "code", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listInspection = result.data.content;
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
}

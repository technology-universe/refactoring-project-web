import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel, LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { CapacityManagDomesticModel } from '../../shared/models/extended-data.model';

@Component({
  selector: 'app-capacity-mng-domestic',
  templateUrl: './capacity-mng-domestic.component.html',
  styleUrls: ['./capacity-mng-domestic.component.scss']
})
export class CapacityMngDomesticComponent implements OnInit {
  currentLayer: LayerListModel = new LayerListModel;
  currentObjFields: LayerFieldsModel[] = [];
  extendedCode: string = window.location.pathname.replace("/data-management/extended/", "");
  showingData: CapacityManagDomesticModel[] = [];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  constructor(private extendedDataService: ExtendedDataService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadObjClassData();
    this.loadObjFieldsData();
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadObjClassData(){
    try {
      this.extendedDataService.getExtendedObjClassByCode(this.extendedCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentLayer = result.data[0] as LayerListModel;
          console.log(this.currentLayer);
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

  loadObjFieldsData(){
    try {
      this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentObjFields = result.data;
          console.log(this.currentObjFields);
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

  loadData(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string){
    this.isShowLoading = true;
    try {
      this.extendedDataService.getListPaging(layerCode, page, sort, sortBy, searchKey).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          this.showingData = data.content;
          this.totalData = data.totalElements;
          this.changeUrl();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }
  
  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel;
    for (let field of this.currentObjFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    return objField.name;
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    },{
      key: "sort",
      value: this.sort
    },{
      key: "sortBy",
      value: this.sortBy
    },{
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  create(){

  }

  detail(id: string){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/detail`, id], {queryParams: {}});
  }

  edit(id: string){

  }

  delete(id: string){

  }

}

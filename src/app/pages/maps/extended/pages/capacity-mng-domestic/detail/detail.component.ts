import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel, LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import { CapacityManagDomesticModel, BaseEntModel } from '../../../shared/models/extended-data.model';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  dataId: string = "";
  showingData: CapacityManagDomesticModel = new CapacityManagDomesticModel;
  baseEntData: BaseEntModel = new BaseEntModel;
  extendedCode: string = "";
  linkCode: string = "SupportedDomesticEnt";
  listLinkData: any = [];

  isShowLoading: boolean = false;

  constructor(private extendedDataService: ExtendedDataService, private extendedManagementService: ExtendedManagementService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService) { 
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/detail/"+this.dataId, "");
    })
  }

  ngOnInit(): void {
    this.loadData(this.extendedCode, this.dataId)
  }

  loadData(layerCode: string, id: string) {
    try {
      this.extendedDataService.getDetailById(layerCode, id).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.getBaseEntByCode(this.showingData.code);
          this.getListLinkDataByCode(this.linkCode, this.showingData.code);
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

  getBaseEntByCode(code: string){
    try {
      this.extendedManagementService.getBaseEntByCode(code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.baseEntData = result.data;
          console.log(this.showingData);
          console.log(this.baseEntData)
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

  getListLinkDataByCode(linkCode: string, code: string) {
    try {
      this.extendedDataService.getListLinkDataByCode(linkCode, code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLinkData = result.data;
          console.log(this.listLinkData)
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

  back(){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}`], {queryParams: {}});
  }
}

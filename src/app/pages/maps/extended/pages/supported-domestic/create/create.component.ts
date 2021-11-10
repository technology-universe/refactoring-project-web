import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import { CapacityManagDomesticModel, BaseEntModel, SupportedDomesticModel } from '../../../shared/models/extended-data.model';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  isCreatePage: boolean = true;

  dataId: string = "";
  showingData: SupportedDomesticModel = new SupportedDomesticModel;
  currentObjFields: LayerFieldsModel[] = [];
  baseEntData: BaseEntModel = new BaseEntModel;
  extendedCode: string = "";

  linkCode: string = "CapacityManagDomestic";
  listLinkData: CapacityManagDomesticModel[] = [];
  selectionLinkYear: number = 0;
  selectionLinkData: CapacityManagDomesticModel = new CapacityManagDomesticModel;
  linkObjFields: LayerFieldsModel[] = [];

  constructor(private extendedDataService: ExtendedDataService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  ngOnInit(): void {
    this.checkPageType();
    this.loadObjFieldsData();
  }

  checkPageType(){
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/update/"+this.dataId, "");
    }
    else {
      this.isCreatePage = true;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/create", "");
    }
    console.log("is Create Page", this.isCreatePage)
    console.log("code", this.extendedCode)
  }

  loadObjFieldsData(){
    try {
      this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentObjFields = result.data;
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

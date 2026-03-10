import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { FormSubscribedModel } from '../../../shared/models/extended-management.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { FormComponent } from './form/form.component';
import { ActivatedRoute, Router } from "@angular/router";
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild("selectboxDataLayerId") _selectboxDataLayer: SelectboxWSearchComponent;
  @ViewChild("selectboxEnterpriseId") _selectboxEnterprise: SelectboxWSearchComponent;
  @ViewChild(FormComponent) _formComponent: FormComponent;
  isHiddenMap: boolean = true;
  isSelectedEnterprise: boolean = false;

  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;
  selectionEnterprise: any = {};

  listDataLayers: LayerListModel[] = [];
  listEnterprises: any = [];
  extendInfoData: any = {};
  enterpriseInfo: any = {};
  public idExtendLayer: string = "";
  public codeEnt: string = "";
  public iscreateByCode: boolean = false;
  public isCreatePage: boolean = true;
  public layerCode: string = "CleanerProdEnt";

  constructor(public authService: AuthService, public layerListService: LayerListService, private toast: ToastrService,
    private extMgntService: ExtendedManagementService, private router: Router, private activatedRoute: ActivatedRoute, public translate: TranslateService, public basicService: BasicService,
    ) {
    this.activatedRoute.paramMap.subscribe(data => {
      this.codeEnt = data.get("code");
      this.idExtendLayer = data.get("id");
    })
    this.selectionExtendedLayer.code = "CleanerProdEnt";
    this.selectionExtendedLayer.subCode = "";
    if (this.router.url.includes("/create")) this.isCreatePage = true;
    else this.isCreatePage = false;
    this.iscreateByCode = this.router.url.includes("/createByCode")
  }

  ngOnInit(): void {
    if (!this.isCreatePage && this.idExtendLayer) {
      this.isSelectedEnterprise = true;
      this.isHiddenMap = false;
      this.getExtendLayerById(this.selectionExtendedLayer.code, this.selectionDataLayer.subCode, this.idExtendLayer)
    } else if (this.iscreateByCode) {
      this.isSelectedEnterprise = true;
      this.getListDataLayers();
      this.getEnterprisesByCode(this.codeEnt);
    }
    else {
      this.getListDataLayers();
    }
  }

  //#region main func
  getListDataLayers() {
    this.layerListService.getListByFuncCode("FMITDA", "asc", "name", "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listDataLayers = result.data as LayerListModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getListEnterprises(layerCode: string, layerSubCode: string) {
    this.extMgntService.getListBaseEnt(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listEnterprises = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getEnterprisesByCode(code: string) {
    this.extMgntService.getBaseEntByBusinessCode(code).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.enterpriseInfo = result.data;
        let data = {
          isCreatePage: this.isCreatePage,
          dataLayer: this.selectionDataLayer,
          extendedLayer: this.selectionExtendedLayer,
          enterprise: this.enterpriseInfo,
          extendData: Object.keys(this.extendInfoData).length != 0 ? this.extendInfoData : null
        } as FormSubscribedModel;
        this.backToForm(data)
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  getExtendLayerById(layerCode: string, layerSubCode: string, id: string) {
    this.extMgntService.getExtendLayerById(layerCode, layerSubCode, id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.extendInfoData = result.data;
        this.getEnterprisesByCode(this.extendInfoData.code);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  setExtendedName() {
    let name = "";
    if (this.selectionExtendedLayer.name) name = this.selectionExtendedLayer.name.replace("Doanh nghiệp ", "");
    return name;
  }

  backToForm(data: FormSubscribedModel) {
    this.isHiddenMap = true;
    this._formComponent.subscribedFromSelectionEnterprise(data);
  }

  toggleShowHide() {
    this.isHiddenMap = !this.isHiddenMap;
  }
  refreshEnterpriseDisplay() {
    this._selectboxEnterprise.refresh();
    this.isSelectedEnterprise = false;
    this.isHiddenMap = true;
    this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode);
  }
  onSelectDataLayer($event) {
    this.selectionDataLayer = $event.data;
    this.refreshEnterpriseDisplay();
  }

  onSelectEnterprise(enterprise: any) {
    this.selectionEnterprise = enterprise.data;
    this.isSelectedEnterprise = true;
    let data = {
      isCreatePage: this.isCreatePage,
      dataLayer: this.selectionDataLayer,
      extendedLayer: this.selectionExtendedLayer,
      enterprise: this.selectionEnterprise,
      extendData: null
    } as FormSubscribedModel;
    this.backToForm(data)
  }

  back() {
    if (this.codeEnt) this.router.navigateByUrl(`data-management/extended/${this.layerCode}/detail/${this.codeEnt}`);
    else this.router.navigateByUrl(`data-management/extended/${this.layerCode}`);
  }
  //#endregion

}

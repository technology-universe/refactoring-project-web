import { Component, OnInit, ViewChild } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { FormSubscribedModel } from '@app/pages/maps/extended/shared/models/extended-management.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { ExtendedManagementService } from '@app/pages/maps/extended/shared/services/extended-management.service';
import { FormComponent } from './form/form.component';
import { ActivatedRoute, Router } from "@angular/router";
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { SelectboxWSearchBusinessComponent } from '../../reused/selectbox-w-search/selectbox-w-search.component';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @ViewChild("selectboxDataLayerId") _selectboxDataLayer: SelectboxWSearchComponent;
  @ViewChild("selectboxEnterpriseId") _selectboxEnterprise: SelectboxWSearchBusinessComponent;
  @ViewChild("selectboxYearListId") _selectboxYearList: SelectboxWSearchComponent;
  @ViewChild("selectboxPlanId") _selectboxPlanList: SelectboxWSearchComponent;
  @ViewChild("selectboxScopeId") _selectboxScopeList: SelectboxWSearchComponent; 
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

  selectedYear: any = {};
  yearValue: string = "";
  yearsList: any[] = [];
  listPlans: InspectionPlanModel[] = [];
  selectedPlanId: string = "";
  selectedPlan: InspectionPlanModel = new InspectionPlanModel;
  scopeList: any[] = [];
  selectedScope: any = {};

  constructor(public authService: AuthService, readonly mapService: MapService, public layerListService: LayerListService, private toast: ToastrService, private basicService: BasicService,
    private extMgntService: ExtendedManagementService, private router: Router, private activatedRoute: ActivatedRoute, public translate: TranslateService,
    private planService: PlanService) {
    this.activatedRoute.paramMap.subscribe(data => {
      
      this.codeEnt = data.get("code");
      this.idExtendLayer = data.get("id");
    })
    this.selectionExtendedLayer.code = "Inspection";
    this.selectionExtendedLayer.subCode = "";
    if (this.router.url.includes("/create")) this.isCreatePage = true;
    else this.isCreatePage = false;
    this.iscreateByCode = this.router.url.includes("/createByCode")
  }

  ngOnInit(): void {
    debugger
    if (!this.isCreatePage && this.idExtendLayer) { // EDIT FORM
      this.isSelectedEnterprise = true;
      this.isHiddenMap = false;
      this.getExtendLayerById(this.selectionExtendedLayer.code, this.selectionDataLayer.subCode, this.idExtendLayer)
    } else if (this.iscreateByCode) { // CREATE SECOND IN DETAIL
      this.isSelectedEnterprise = true;
      this.getListDataLayers();
      this.getEnterprisesByCode(this.codeEnt);
      // this.getExtendLayerById(this.selectionExtendedLayer.code, this.selectionDataLayer.subCode, this.idExtendLayer)
    }
    else { // CREATE FIRST OUTSIDE DETAIL
      this.getListDataLayers();
    }
    this.loadYears();
    this.loadListPlans();
    this.loadScopeList();
  }

  ngAfterViewInit(): void {
    let selectedYear = this.yearsList.filter((item) => item.id === this.yearValue)[0];
    if (selectedYear) {
      this._selectboxYearList.selectedRow(selectedYear);
    } else {
      // this._selectboxYearList.selectedRow(this.objClassList[0]);
    }
  }

  isEmptyObject(obj) {
    return Object.keys(obj).length === 0;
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
    this.extMgntService.getBaseEntByCode(code).subscribe(rs => {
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
        debugger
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
        debugger
        this.getEnterprisesByCode(this.extendInfoData.code);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadYears() {
    this.yearsList = this.basicService.getYearsList(true);
  }

  onChangeYear($event) {
    this.selectedYear = $event.data;
    this.yearValue = this.selectedYear.id;
    this.loadListPlans();
  }

  onSelectPlan($event) {
    this.selectedPlanId = $event.id;
    if (this.selectedPlanId) {
      this.selectedPlan = $event.data;
      //this.setValue(this.selectedPlan);
    } else {
      this.selectedPlan = new InspectionPlanModel;
    }
    this.listEnterprises = this.selectedPlan.targets;
    console.log("listEnterprises", this.listEnterprises);
    this._selectboxScopeList.refresh();
  }

  loadListPlans() {
    // this._selectboxPlanList.refresh();
    // this._selectboxEnterprise.refresh();
    let fieldsCode = '';
    let year = '';
    if (this.selectionDataLayer.code) {
      fieldsCode = this.selectionDataLayer.code
    }
    if (this.selectedYear.id) {
      year = this.selectedYear.id;
    }
    this.planService.getListInspectionPlans(fieldsCode, year).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listPlans = result.data;
        for (let plan of this.listPlans) {
          let type = (plan.type && plan.type.name) ? plan.type.name : this.translate.instant("inspection-team-type_name");
          let fields = (plan.fields && plan.fields.name) ? plan.fields.name : this.translate.instant("inspection-team-fields_name");
          let period = plan.period ? plan.period : "";
          plan.name = this.translate.instant("inspection-team-name").replace("{Type}", type).replace("{Fields}", fields).replace("{Period}", period);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadScopeList() {
    this.planService.getScope().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.scopeList = result.data;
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
    //this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode);
  }

  onSelectDataLayer($event) {
    this.selectionDataLayer = $event.data;
    // this.refreshEnterpriseDisplay();
    this._selectboxPlanList.refresh();
    this.loadListPlans();
    this.listEnterprises = [];
  }

  onSelectEnterprise(enterprise: any) {
    this.selectionEnterprise = enterprise.data;
    this.isSelectedEnterprise = true;
    let data = {
      isCreatePage: this.isCreatePage,
      dataLayer: this.selectionDataLayer,
      extendedLayer: this.selectionExtendedLayer,
      enterprise: this.selectionEnterprise,
      extendData: null,
      selectedScope: this.selectedScope
    } as FormSubscribedModel;
    this.backToForm(data)
  }

  onSelectScope($event) {
    debugger
    this.isSelectedEnterprise = false;
    this.listEnterprises = [];
    this._selectboxEnterprise.refresh();
    if ($event.data.code === 'INPLAN') {
      // enterprises load by inspection plan
      this.listEnterprises = this.selectedPlan.targets;
    } else if ($event.data.code === "OUTPLAN") {
      // enterprises load by layer
      this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode);
    }
    this.selectedScope = $event.data;
  }

  back() {
    this.basicService.backToPreviousPage("inspection/management");
  }
  //#endregion

}

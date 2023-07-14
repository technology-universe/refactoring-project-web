import { Component, OnInit } from '@angular/core';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from "@angular/router";
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { SailorManageModel } from '../../../shared/models/extended-data.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { FieldsService } from '@core/services/fields/fields.service';
import { BaseEntModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { IndustrialClusterEnt } from '@app/pages/maps/extended/shared/models/extended-data.model';
import { ApiReturnModel, ShapeModel, MapClickedModel } from '@shared/models/global.model';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { SearchService } from '@app/pages/maps/data-management-ol/shared/services/search.service';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedIndustrialCluster;

  dataId: string = "";
  parentCode: string = "";
  showingData: IndustrialClusterEnt = new IndustrialClusterEnt;
  childFields: LayerFieldsModel[] = [];
  parentObjClass: LayerListModel = new LayerListModel;
  parentData:any = {};
  objClass:LayerListModel = new LayerListModel;
  entsData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = "";
  industrialClusterCode:string = 'IndustrialCluster';
  // map
  isShowMap: boolean = false;
  dataLoaded :boolean = false;
  isShowFillingInput: boolean = false;
  mapShape: ShapeModel = new ShapeModel;

  parent: any;
  coords: string = "";
  fillingInputShape: ShapeModel = new ShapeModel;
  mapClickedShape: ShapeModel = new ShapeModel;
  mapClicked: MapClickedModel = new MapClickedModel;

  constructor(private searchService: SearchService,private layerListService: LayerListService,private extendedDataService: ExtendedDataService, private authService: AuthService, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private fieldsService: FieldsService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;

      })
      this.activatedRoute.queryParams.subscribe(data => {
        this.parentCode= data.parentCode ? data.parentCode : '';
      })
    }

  ngOnInit() {
    this.isShowMap = false;
    this.dataLoaded = false;
    this.checkPageType();
  }

  async checkPageType(){
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = this.currentMenuRoute.replace("/data-management/extended/", "").replace("/update/"+this.dataId, "");
    }
    else {
      this.isCreatePage = true;
      this.extendedCode = this.currentMenuRoute.replace("/data-management/extended/", "").replace("/create", "");
    }
    this.loadParentObjClass();
  }

  loadParentObjClass(){
    this.extendedDataService.getExtendedObjClassByCode(this.industrialClusterCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as LayerListModel[];
        this.parentObjClass = data.find(d=>d.code.toLowerCase() == this.industrialClusterCode.toLowerCase())
        this.loadParentData();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadParentData(){
    this.searchService.searchByCode(this.industrialClusterCode,'',this.parentCode).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.parentData = result.data;
        this.parent = {
          parentData: this.parentData,
          parentLayer: this.parentObjClass,
        }
        this.loadObjFieldsData();
        this.loadObjClass();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadObjClass(){
    this.extendedDataService.getExtendedObjClassByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as LayerListModel[];
        this.objClass = data.find(d=>d.code.toLowerCase() == this.extendedCode.toLowerCase())
        if (this.isCreatePage) {
          this.dataLoaded = true;
          this.filterNotInputFields();
        }
        else {
          this.loadData(this.extendedCode, this.dataId);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadObjFieldsData(){
    this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.childFields = result.data as LayerFieldsModel[];
        if(this.childFields.some(c=>c.code.toLowerCase() === "shape")){
          this.isShowMap = true;
        }     
        if (this.isShowMap) {
          if (this.isCreatePage) this.mapShape = new ShapeModel;
          else {
            this.mapShape = this.showingData ? this.showingData.shape : new ShapeModel;
            if (this.mapShape?.coordinates) this.coords = this.mapShape?.coordinates[0] + "," + this.mapShape?.coordinates[1];
          }
        } 
        this.loadObjClass();

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData(layerCode: string, id: string) {
    this.extendedDataService.getDetailById(layerCode, id).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data as IndustrialClusterEnt;
        if (this.isShowMap) {
          this.mapShape = this.showingData ? this.showingData.shape : new ShapeModel;
          if (this.mapShape?.coordinates) this.coords = this.mapShape?.coordinates[0] + "," + this.mapShape?.coordinates[1];
        } 
        this.filterNotInputFields();
        this.dataLoaded = true;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }
  
  back(){
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.childFields, this._notShowingEditorFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region submit data
  loadEntData(apiUrl: string){
    this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.entsData = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getEntData(code: string){
    let entData = new BaseEntModel;
    for (let ent of this.entsData) {
      if (ent.code === code) {
        entData = ent;
        break;
      }
    }
    return entData;
  }

  submit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) { 
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      if (this.coords) {
        let lnglatArr = this.coords.split(",");
        if (this.isCreatePage || (
            !this.isCreatePage && ((
              this.mapShape?.coordinates &&
              (parseFloat(lnglatArr[0]) != this.mapShape?.coordinates[0]) &&
              (parseFloat(lnglatArr[1]) != this.mapShape?.coordinates[1])) ||
              !this.mapShape?.coordinates))) {
          data["Shape"] = {
            type: "Point",
            coordinates: [parseFloat(lnglatArr[0]), parseFloat(lnglatArr[1])]
          };
          data["District"] = {
            code: (this.mapClicked.district && this.mapClicked.district.code) ? this.mapClicked.district.code : null
          }
          data["Ward"] = {
            code: (this.mapClicked.ward && this.mapClicked.ward.code) ? this.mapClicked.ward.code : null
          }
        }
      }
      if (this.isCreatePage) this.create(data);
      else this.update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data){
    this.extendedDataService.createData(this.extendedCode, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_create_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data){
    this.extendedDataService.updateData(this.extendedCode, id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  //#region map
  onMapClicked($event: MapClickedModel) {
    this.mapClickedShape = $event.shape;
    this.mapClicked = $event;
    this.coords = this.mapClickedShape.coordinates[0] + "," + this.mapClickedShape.coordinates[1];
    this.isShowFillingInput = false;
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  toggleFillingInput() {
    this.isShowFillingInput = !this.isShowFillingInput;
  }

  onFillingInput($event) {
    this.fillingInputShape = new ShapeModel;
    this.fillingInputShape.coordinates = $event;
    this.fillingInputShape.type = DrawType.Point;
    // this.mapClickedShape = $event.shape;
    // this.mapClicked = $event;
    // this.coords = this.mapClickedShape.coordinates[0] + "," + this.mapClickedShape.coordinates[1];
    // this.pubSubService.onFillingCoordinates(this.mapClickedShape);
  }


  //#endregion

    //#region Validate Input
    validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
      return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
    }
    //#endregion
}

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from "@angular/router";
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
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
import { SelectionInsideLayerComponent } from './selection-inside-layer/selection-inside-layer.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit{
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  _notShowingEditorFields: string[] = [...PopupConfig.notShowingExtendedIndustrialCluster]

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
  industrialClusterNotShowCreateCode = 'IndustryName';
  industrialClusterList: any[] = [];
  industrialClusterEntList: IndustrialClusterEnt[] = [];
  selectedIndustrialCluster:any = {code: ""};
  isChosedParent:boolean = false;
  // map
  isShowMap: boolean = false;
  dataLoaded :boolean = false;
  shapeMode: boolean = false;
  isShowFillingInput: boolean = false;
  mapShape: ShapeModel = new ShapeModel;

  parent: any;
  coords: string = "";
  fillingInputShape: ShapeModel = new ShapeModel;
  mapClickedShape: ShapeModel = new ShapeModel;
  mapClicked: MapClickedModel = new MapClickedModel;

  @ViewChild(SelectionInsideLayerComponent) _map: SelectionInsideLayerComponent;

  constructor(private searchService: SearchService,private layerListService: LayerListService,private extendedDataService: ExtendedDataService, private authService: AuthService, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private fieldsService: FieldsService, private changeDetectorRef: ChangeDetectorRef) { 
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
    this.shapeMode = false;
    this.coords = '';
    this.checkPageType();
  }

  ngAfterViewChecked(): void {
    this.changeDetectorRef.detectChanges();  
  }
  
  checkPageType(){
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = this.currentMenuRoute.replace("/data-management/extended/", "").replace("/update/"+this.dataId, "");
    }
    else {
      this.isCreatePage = true;
      this.extendedCode = this.currentMenuRoute.replace("/data-management/extended/", "").replace("/create", "");
    }
    this.loadIndustrialClusterList();
  }

  loadIndustrialClusterList(){
    this.searchService.searchCombobox(this.industrialClusterCode,'','name').subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.industrialClusterList = result.data;
        this.loadParentObjClass();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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
    if(this.isCreatePage && !this.shapeMode){
      this.loadAllIndClusEnt();
    }else{
      this.searchService.searchByCode(this.industrialClusterCode,'',this.parentCode).subscribe(rs=>{
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.parentData = result.data;
          this.parent = {
            parentData: this.parentData,
            parentLayer: this.parentObjClass,
          }
          if(this.shapeMode){
            this._map.parent = this.parent;  
            this._map.load(this.parent);
          }else{
            this.loadAllIndClusEnt();
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
    
  }

    loadObjClass(){
    this.extendedDataService.getExtendedObjClassByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as LayerListModel[];
        this.objClass = data.find(d=>d.code.toLowerCase() == this.extendedCode.toLowerCase())
        if (this.isCreatePage) {
          this.filterNotInputFields(); 
          this.dataLoaded = true;
          this.shapeMode = true;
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
        // Remove IndustryName
        this.customChildFields();
        if(this.childFields.some(c=>c.code.toLowerCase() === "shape")){
          this.isShowMap = true;
        }    
        this.loadObjClass();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  customChildFields(){
    if(this.isCreatePage){
      this.childFields = this.childFields.filter(c=>c.code.toLowerCase() != this.industrialClusterNotShowCreateCode.toLowerCase())
    }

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
        this.shapeMode = true;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  loadAllIndClusEnt(){
    this.isShowLoading = true;
    this.extendedDataService.getAllIndClusEnt('').subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.industrialClusterEntList = result.data;
        this.loadObjFieldsData();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }
  onChangeIndustrialCluster($event){
    this.selectedIndustrialCluster = $event.data;
    this.parentCode = this.selectedIndustrialCluster.code;  
    this.isChosedParent = true;
    this.coords = '';
    this.loadParentData();
  }

  back(){
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }

  //#region Auto Form
  filterNotInputFields() {
    if(this._notShowingEditorFields.indexOf('district') === -1){
      this._notShowingEditorFields.push('district', 'ward', 'censorshipstatus');
    }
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
    if (requirementData.isValid && this.parentCode && this.parentCode != "") { 
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data["Code"] = this.parentCode;
      data['CensorshipStatusCode'] = "0";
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
      if(!this.parentCode || this.parentCode == ''){
        requirementData.invalidFields.push('Cụm công nghiệp')
      }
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
  }


  //#endregion

    //#region Validate Input
    validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
      return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
    }
    //#endregion
}

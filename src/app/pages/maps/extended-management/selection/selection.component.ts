import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ExtendedManagementService } from '../shared/services/extended-management.service';

@Component({
  selector: 'extended-management-selection',
  templateUrl: './selection.component.html',
  styleUrls: ['./selection.component.scss']
})
export class SelectionComponent implements OnInit {
  @Output() onSelectionLayer = new EventEmitter<any>();
  @Output() onSelectionEnterprise = new EventEmitter<any>();

  @ViewChild("selectboxExtendedLayerId") _selectboxExtendedLayerId: SelectboxWSearchComponent;
  @ViewChild("selectboxDataLayerId") _selectboxDataLayerId: SelectboxWSearchComponent;

  listExtendedLayers: LayerListModel[] = [];
  listDataLayers: LayerListModel[] = [];
  listEnterprises: any = [];
  showingEnterprises: any = [];

  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;
  selectionEnterprise: any = {id: ""};

  isShowLoading: boolean = false;
  isValidSelection: boolean = false;

  page: number = 1;
  pageSize: number = 10;
  searchKey: string = "";
  sort: string = "asc";
  sortBy: string = "name";

  constructor(private layerListService: LayerListService, public authService: AuthService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public extMgntService: ExtendedManagementService) { }

  ngOnInit(): void {
    this.getListDataLayers();
    this.getListExtendedLayers();
  }

  subscribeFromSelectionEnterprise(data) {
    this.selectionEnterprise = data;
  }

  getListExtendedLayers(){
    try {
      this.layerListService.getListByFuncCode("FMITDE", "asc", "name", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listExtendedLayers = result.data as LayerListModel[];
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

  getListDataLayers(){
    try {
      this.layerListService.getListByFuncCode("FMITDA", "asc", "name", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDataLayers = result.data as LayerListModel[];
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

  getListEnterprises(layerCode: string, layerSubCode: string, page: number, sort: string, sortBy: string, searchKey: string){
    try {
      this.isShowLoading = true;
      this.extMgntService.getListPagingEnterprises(layerCode, layerSubCode, page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          if (result.data.content) this.showingEnterprises = result.data.content;
          else this.showingEnterprises = [];
          this.getAllEnterprises(layerCode, layerSubCode, searchKey);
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

  getAllEnterprises(layerCode: string, layerSubCode: string, searchKey: string){
    try {
      this.extMgntService.getListEnterprises(layerCode, layerSubCode, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listEnterprises = result.data;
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

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  changePage($event) {
    this.page = $event as number;
    this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  onSelectEnterprise(enterprise: any){
    this.selectionEnterprise = enterprise;
    this.onSelectionEnterprise.emit(this.selectionEnterprise);
  }

  onSelectExtendedLayer($event){
    this.selectionExtendedLayer = $event.data;
    this.extMgntService.getListEnterprises(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode, "").subscribe(rs => {
      console.log(rs)
    })
    this.checkToPublishData();
  }

  onSelectDataLayer($event){
    this.selectionDataLayer = $event.data;
    this.checkToPublishData();
  }

  checkToPublishData(){
    if (this.selectionExtendedLayer.id && this.selectionDataLayer.id) {
      this.isValidSelection = true;
      let data = {
        extendLayer: this.selectionExtendedLayer,
        dataLayer: this.selectionDataLayer
      };
      this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey);
      this.onSelectionLayer.emit(data);
    }
    else this.isValidSelection = false;
  }

}

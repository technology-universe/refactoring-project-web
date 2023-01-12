import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { UpdateComponent } from './update/update.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { ConstraintConfigComponent } from './constraint-config/constraint-config.component';
import { CreateComponent } from './create/create.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { MainService } from '@app/core/services/main/main.service';


@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss']
})
export class ObjFieldConfigComponent implements OnInit {
  @ViewChild(SearchboxComponent) _searchbox: SearchboxComponent;
  @ViewChild(CreateComponent) _createModal: CreateComponent;
  @ViewChild(UpdateComponent) _updateModal: UpdateComponent;
  @ViewChild(ConfirmModalComponent) deleteModal;

  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  //url
  sort: string = "desc";
  sortBy: string = "createdAt";
  searchKey: string = "";
  //pagination
  pageSize: number = 10;
  page: number = 1;

  selectedLayer: LayerListModel;
  layerAttributes: LayerFieldsModel[] = [];
  isShowLoading: boolean = false;
  //delete Modal
  title: string;
  subTitle: string;
  modalType: string;
  idObjclass: string;
  constructor(public authService: AuthService, 
    public activatedRoute: ActivatedRoute, 
    public layerListService:LayerListService,
    public toast: ToastrService, 
    public translate: TranslateService, 
    public basicService: BasicService,
    private _mainService: MainService,
    ) { 
      this.activatedRoute.params.subscribe(params => {
        this.idObjclass = params.id;
      })
    }

  ngOnInit(): void {
    this.getobjclass(this.idObjclass);
    //this.onSubscribeSelectedLayer(this.selectedLayer);
  }

  delete(model : LayerFieldsModel){
    this.title = "obj-class-management-field_obj_field_delete_title";
    this.subTitle = "obj-class-management-field_obj_class_delete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(model.id);
  }

  onSubscribeSelectedLayer(layer: LayerListModel){
    this.selectedLayer = layer;
    this.page = 1;
    this.searchKey = "";
    this._searchbox.refresh();
    this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey);
  }

  getList(layerCode: string, layerSubCode: string, searchKey: string) {
    this.isShowLoading = true;
    this.layerListService.getLayerFieldsWithSearchV2(layerCode, layerSubCode, searchKey).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.layerAttributes = result.data as LayerFieldsModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getobjclass(id: string) {
    this.isShowLoading = true;
    this._mainService.getObjClassV2ById(id).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectedLayer = result.data  as LayerListModel;
        console.log("getobjclass",this.selectedLayer);
        this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  search($event){
    this.searchKey = $event.search_string;
    this.page = 1;
    this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey);
  }

  openUpdateFieldName(objField: LayerFieldsModel){
    this._updateModal.open(objField);
  }

  openConstraintConfigModal(objField: LayerFieldsModel){
  }

  onUpdateSuccess(){
    this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey);
  }

  create(){
    this._createModal.open(this.selectedLayer.code);
  }

  submitDelete($event){
    this.deleteModal.close();
    this._deleteObjFile($event);
  }
  
 _deleteObjFile(id: string){
  this.isShowLoading = true;
  this.layerListService.deleteLayerFieldV2(id).subscribe(rs => {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.toast.success(this.translate.instant('obj-class-management-field_obj_field_delete_success_title'));
      this.onUpdateSuccess()
    } else {
      if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    }
  }, error => {
    this.toast.error(error.message);
  })
 }
 back(){
  this.basicService.backToPreviousPage('system-management/lgsp');
}
}
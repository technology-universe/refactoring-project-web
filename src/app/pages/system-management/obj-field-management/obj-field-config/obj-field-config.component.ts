import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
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
import { ModelType } from '@app/shared/enums/model-type.enum';
import { TableStatus } from '@app/shared/enums/table-status.enum';

@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss']
})
export class ObjFieldConfigComponent implements OnInit {
  @ViewChild(SearchboxComponent) _searchbox: SearchboxComponent;
  @ViewChild(CreateComponent) _createModal: CreateComponent;
  @ViewChild(UpdateComponent) _updateModal: UpdateComponent;
  @ViewChild(ConfirmModalComponent) confirmModal;
  @ViewChild('handleStatus3Modal') handleStatus3Modal:ConfirmModalComponent;
  @ViewChild(ConstraintConfigComponent)
  _constraintConfigModal: ConstraintConfigComponent;
  @Output() onCreate_Table_Field = new EventEmitter();

  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  //url
  sort: string = "desc";
  sortBy: string = "createdAt";
  searchKey: string = "";
  //pagination
  pageSize: number = 10;
  page: number = 1;

  readonly TABLE_STATUS = TableStatus;
  selectedLayer: LayerListModel;
  selectedLayerStatusCode: TableStatus = TableStatus.NotCreated;
  layerAttributes: LayerFieldsModel[] = [];
  //delete Modal
  title: string;
  subTitle: string;
  modalType: string;
  constructor(public _authService: AuthService, public activatedRoute: ActivatedRoute, public _layerListService:LayerListService,
    public _toastrService: ToastrService, public translate: TranslateService, public basicService: BasicService) { }

  ngOnInit(): void {
  }



  onSubscribeSelectedLayer(layer: LayerListModel){
    if(layer.code != 'null'){
      this.selectedLayer = layer;
      this.selectedLayerStatusCode = this.selectedLayer.tableStatus ? this.selectedLayer.tableStatus.code as TableStatus : TableStatus.NotCreated;
      this.page = 1;
      this.searchKey = "";
      this._searchbox.refresh();
      this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey);
    }else{
      this.layerAttributes = [];
      this.selectedLayerStatusCode = TableStatus.NotCreated;
    }
    
  }

  getList(layerCode: string, layerSubCode: string, searchKey: string) {
    const api = !this.isDynamicObjClass() ?
    this._layerListService.getLayerFieldsWithSearch(layerCode, layerSubCode, searchKey) :
    this._layerListService.getLayerFieldsWithSearchV2(layerCode, layerSubCode, searchKey);
    api.subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.layerAttributes = result.data as LayerFieldsModel[];
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastrService.error(result.message);
      }
    }, error => {
      this._toastrService.error(error.message);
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

  onUpdateSuccess(handlechange:string){
    if(this.selectedLayerStatusCode == TableStatus.CreatedAndUpdated){
      this.onCreate_Table_Field.emit();
    }
    else{
      if(handlechange == 'CreateTable'){
        this.onCreate_Table_Field.emit();
      }else{
        this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey);
      }
    }
  }
   

  handleModal(model:any, type:string){
    if(type=='create'){
      switch(this.selectedLayerStatusCode){
        case TableStatus.NotCreated:
          this.title = "obj-class-management_table-create_confirm_title";
          this.subTitle = "obj-class-management_table-create_confirm_content";
          break;
        case TableStatus.AddingColumn:
          this.title = "obj-class-management_table-create_confirm_title";
          this.subTitle = "obj-class-management_table-create_waiting-add_title";
          break;
        case TableStatus.DeletingColumn:
          this.title = "obj-class-management_table-create_waiting-delete_title";
          this.subTitle = "obj-class-management_table-create_waiting-delete_content";
          break;
        default: 
          break;   
      }
    }
    else{
      this.title = "obj-class-management-field_obj_field_delete_title";
      this.subTitle = "obj-class-management-field_obj_class_delete_subtitle";
    }
    let data = {
      model: model,
      type: type,
    }
    this.modalType = type;
    this.confirmModal.open(data);
  }

  handleStandardizeTable($event) {
    if (!this.selectedLayer.code) return;

    const data = {
      mode: 1,
      objClasses: [
          {
              code: this.selectedLayer.code
          }
      ]
    };

    this.standardizeTable(data);
  }

  createObjField(){
    this._createModal.open(this.selectedLayer.code, this.layerAttributes.length);
  }

  submit($event){
    const data = $event.model as LayerFieldsModel;
    if (!data) return;

    this.confirmModal.close();
    if($event.type == 'create'){ // tạo mới bảng dữ liệu
      if(this.selectedLayerStatusCode == TableStatus.DeletingColumn){  // đang chờ cập nhật xóa thuộc tính
        this.handleStatus3Modal.open(data)
      }
      else{
        this.createTableObj(data.code);
      }
    }else if($event.type == 'delete'){  // xóa thuộc tính
      this.deleteObjFile(data.id, data.objClassCode); 
    }
  }
  submit3($event){
    this.handleStatus3Modal.close();
    this.confirmModal.close();
    this.createTableObj($event.code);
  }

  createTableObj(objClassCode:string){
    let data = {
      objClassCode: objClassCode
    }
    this._layerListService.createTableObj(data).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this._toastrService.success(this.translate.instant('obj-class-management_table-create_success'));
        this.onUpdateSuccess('CreateTable')
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastrService.error(result.message);
      }
    }, error => {
      this._toastrService.error(error.message);
    })
  }

  deleteObjFile(id: string, objClassCode: string){
  this._layerListService.deleteLayerFieldV2(id, objClassCode).subscribe(rs => {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this._toastrService.success(this.translate.instant('obj-class-management-field_obj_field_delete_success_title'));
      this.onUpdateSuccess('delete')
    } else {
      if (!this._authService.checkInvalidResponse(result)) this._toastrService.error(result.message);
    }
  }, error => {
    this._toastrService.error(error.message);
  })
 }

 standardizeTable(data: any) {
   this._layerListService.standardizeTable(data).subscribe(rs=>{
     const result = rs as ApiReturnModel;
     if(result.code == 0){
       this._toastrService.success(this.translate.instant('obj-class-management_table-standardize_success'));
       this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey);
     } else {
       if (!this._authService.checkInvalidResponse(result)) this._toastrService.error(result.message);
     }
   }, error => {
     this._toastrService.error(error.message);
   })
 }

 isDynamicObjClass() {
  return this.selectedLayer?.type === ModelType.Dynamic;
 }

 handleOpenUpdateFieldName(objField: LayerFieldsModel) {
    this._updateModal.open(objField);
  }

  handleOpenConstraintConfigModal(objField: LayerFieldsModel) {
    this._constraintConfigModal.open(this.selectedLayer, objField);
  }

  handleUpdateSuccess() {
    this._getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey
    );
  }

  private _getList(layerCode: string, layerSubCode: string, searchKey: string) {
    this._layerListService
      .getLayerFieldsWithSearch(layerCode, layerSubCode, searchKey)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.layerAttributes = result.data as LayerFieldsModel[];
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }
}
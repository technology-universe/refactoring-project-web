import { Component, OnInit, ViewChild } from '@angular/core';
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
import { CreateComponent } from './create/create.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';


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

  readonly MODEL_TYPE = ModelType;
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  //url
  sort: string = "desc";
  sortBy: string = "createdAt";
  searchKey: string = "";
  //pagination
  pageSize: number = 10;
  page: number = 1;

  selectedLayer: LayerListModel;
  selectedLayerStatusCode: string = '';
  layerAttributes: LayerFieldsModel[] = [];
  isShowLoading: boolean = false;
  //delete Modal
  title: string;
  subTitle: string;
  modalType: string;
  ObjclassId: string;
  parentcode: string;
  parentsubcode: string;
  parentStatusCode: string;
  constructor(public authService: AuthService, 
    public activatedRoute: ActivatedRoute, 
    public layerListService:LayerListService,
    public toast: ToastrService, 
    public translate: TranslateService, 
    public basicService: BasicService,
    private _dynamicService: DynamicService,
    private _dynamicByAreaService: DynamicByAreaService
    ) { 
      this.activatedRoute.params.subscribe(params => {
        this.ObjclassId = params.id;
      })
      this.activatedRoute.queryParams.subscribe(data => {
        this.parentcode = data.code;
        this.parentsubcode = data.subCode;
        this.parentStatusCode = data.statusCode
      });
      // this.selectedLayer = { "code": this.parentcode, "subCode": this.parentsubcode} as LayerListModel;
      // this.selectedLayerStatusCode = this.parentStatusCode;
    }

  ngOnInit(): void {
    this.getObjClassById(this.ObjclassId);
  }

  onSubscribeSelectedLayer(layer: LayerListModel){
    this.selectedLayer = layer;
    this.page = 1;
    this.searchKey = "";
    this._searchbox.refresh();
    this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey, this.selectedLayer.type);
  }

  getList(layerCode: string, layerSubCode: string, searchKey: string, modelType: ModelType) {
    this.isShowLoading = true;
    this._dynamicService.getListObjectField('seqNum', 'asc', layerCode, layerSubCode, '', { searchKey: searchKey }).subscribe(rs => {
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

  search($event){
    this.searchKey = decodeURIComponent($event.search_string);
    this.page = 1;
    this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey, this.selectedLayer.type);
  }

  openUpdateFieldName(objField: LayerFieldsModel){
    this._updateModal.open(objField);
  }

  onUpdateSuccess(handleChange:string){
    if(this.selectedLayerStatusCode != '0'){
      switch(handleChange){
        case 'CreateTable':
          this.selectedLayerStatusCode = '1';
          break;
        case 'Create':
          if(this.selectedLayerStatusCode != '3'){
            this.selectedLayerStatusCode = '2';
          }
          break;
        case 'Delete':
          this.selectedLayerStatusCode = '3';
          break;
        default: 
          break;
        }
    }
    this.getObjClassById(this.ObjclassId);
  }

  createObjField(){
    this._createModal.open(this.selectedLayer.code, this.layerAttributes?.length);
  }

  handleModal(model:any, type:string){
    if(type=='create'){
      switch(this.selectedLayerStatusCode){
        case '0':
          this.title = "obj-class-management_table-create_confirm_title";
          this.subTitle = "obj-class-management_table-create_confirm_content";
          break;
        case '2':
          this.title = "obj-class-management_table-update_confirm_title";
          this.subTitle = "obj-class-management_table-create_waiting-add_title";
          break;
        case '3':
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

  submit($event){
    const data = $event.model as LayerFieldsModel;
    if (!data) return;

    this.confirmModal.close();
    if($event.type == 'create'){ // tạo mới bảng dữ liệu
      if(this.selectedLayerStatusCode == '3'){  // đang chờ cập nhật xóa thuộc tính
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

  getObjClassById(id: string) {
    this._dynamicService.getObjectClassById(id).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.selectedLayer = result.data; // đã tạo bảng
        this.selectedLayerStatusCode = this.selectedLayer?.tableStatus?.code;
        this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey, this.selectedLayer.type);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  createTableObj(objClassCode:string){
    let data = {
      objClassCode: objClassCode
    }
    this.layerListService.createTableObj(data).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.selectedLayerStatusCode = ''; // đã tạo bảng
        this.toast.success(this.translate.instant('obj-class-management_table-create_success'));
        this.onUpdateSuccess('CreateTable');
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  
  deleteObjFile(id: string, objClassCode: string){
    this.isShowLoading = true;
    this.layerListService.deleteLayerFieldV2(id, objClassCode).subscribe(rs => {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.toast.success(this.translate.instant('obj-class-management-field_obj_field_delete_success_title'));
      this.onUpdateSuccess('Delete')
    } else {
      if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    }
  }, error => {
    this.toast.error(error.message);
  })
 }
 back(){
  this.basicService.backToPreviousPage('system-management/obj-class-extend-management');
}

handleStandardizeTable($event) {
  if (!this.selectedLayer.code) return;

  const data = {
    mode: 1,
    objClasses: [
      {
        code: this.selectedLayer.code,
      },
    ],
  };

  this._standardizeTable(data);
}

private _standardizeTable(data: any) {
  this.layerListService.standardizeTable(data).subscribe(
    (rs) => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(
          this.translate.instant(
            'obj-class-management_table-standardize_success'
          )
        );
        this.getList(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey, this.selectedLayer.type);
      } else {
        if (!this.authService.checkInvalidResponse(result))
          this.toast.error(result.message);
      }
    },
    (error) => {
      this.toast.error(error.message);
    }
  );
}
}
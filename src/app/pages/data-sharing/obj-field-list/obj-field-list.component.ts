import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { UpdateNameComponent } from '../update-name/update-name.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'obj-field-list',
  templateUrl: './obj-field-list.component.html',
  styleUrls: ['./obj-field-list.component.scss']
})
export class ObjFieldListComponent implements OnInit {
  @ViewChild(SearchboxComponent) _searchbox;
  @ViewChild(UpdateNameComponent) _updateFieldNameModal;
  //url
  sort: string = "desc";
  sortBy: string = "createdAt";
  la_searchKey: string = "";
  //pagination
  pageSize: number = 10;
  la_page: number = 1;

  selectedLayer: LayerListModel;
  layerAttributes: LayerFieldsModel[] = [];
  numberOfSharingAttrs: number = 0;
  isShowLoading: boolean = false;
  constructor(public authService: AuthService, public activatedRoute: ActivatedRoute, public layerListService:LayerListService,
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { }

  ngOnInit(): void {
  }

  onSubscribeSelectedLayer(layer: LayerListModel){
    this.selectedLayer = layer;
    this.la_page = 1;
    this.la_searchKey = "";
    this._searchbox.refresh();
    this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
  }

  //#region  layer attributes - la
  la_getList(layerCode: string, layerSubCode: string, searchKey: string) {
    try {
      this.isShowLoading = true;
      this.layerListService.getLayerFieldsWithSearch(layerCode, layerSubCode, searchKey).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerAttributes = result.data as LayerFieldsModel[];
          this.layerAttributes = Basic.removeObjByField(this.layerAttributes, "code", "Id");//remove Id 
          let sharingArr = [];
          this.layerAttributes.map(e => {
            if (e.allowShare == 1) sharingArr.push(e);
          })
          this.numberOfSharingAttrs = sharingArr.length;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  la_search($event){
    this.la_searchKey = $event.search_string;
    this.la_page = 1;
    this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
  }

  la_onCheck(fields: LayerFieldsModel, isCheck: boolean){
    this.la_changeAllowSharing(fields, isCheck, false, false)
  }

  la_onCheckAll(isCheck: boolean){
    for (const [i, fields] of this.layerAttributes.entries()) {
      if (i === this.layerAttributes.length - 1) {
        this.la_changeAllowSharing(fields, isCheck, true, true);
      } else {
        this.la_changeAllowSharing(fields, isCheck, true, false)
      }
    }
  }

  la_checkAllowShare(allowShare: number){
    if (allowShare == 1) return true;
    if (allowShare == 0) return false;
  }

  la_checkShareAll(){
    let result = this.layerAttributes.every(function (e) {
        return e.allowShare === 1;
    });
    return result;
  }

  la_changeAllowSharing(fields: LayerFieldsModel, isCheck: boolean, isAll: boolean, isLast: boolean){
    try {
      this.layerListService.updateSharingLayerField(fields.id, isCheck).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (!isAll) {
            if (isCheck) this.toast.success(this.translate.instant("data_sharing-sharing_field_success"));
            if (!isCheck) this.toast.success(this.translate.instant("data_sharing-disabled_sharing_field_success"));
            this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
          } else {
            if (isLast && isCheck) this.toast.success(this.translate.instant("data_sharing-sharing_all_fields_success"));
            if (isLast && !isCheck) this.toast.success(this.translate.instant("data_sharing-disabled_sharing_all_fields_success"));
            this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  openUpdateFieldName(id: string){
    this._updateFieldNameModal.open(id);
  }

  onUpdateFieldNameSuccess(){
    this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
  }
  //#endregion

}

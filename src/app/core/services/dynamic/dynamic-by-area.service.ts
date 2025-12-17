import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { DynamicConstant } from '@app/core/constant/api-dynamic/Constant';
import {
  ObjFieldDynModel,
  ObjFieldDynViewModel,
} from '@app/shared/models/main.model';
import { BasicService } from '../basic/basic.service';
import { MapService } from '@app/core/map/services/map.service';
import { DynamicService } from './dynamic.service';
import { LayerListService } from '../layerlist/layerlist.service';
import {
  LayerEditorModel,
  LayerGroupModel,
} from '@app/shared/models/layerlist.model';
import { SearchService } from '@app/pages/maps/data-management-ol/shared/services/search.service';
import { map } from 'rxjs/operators';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Injectable({
  providedIn: 'root',
})
export class DynamicByAreaService {
  private readonly _DYNAMIC_API_URL = environment.DYNAMIC_API_URL;
  // private readonly _VALID_AREA = true;

  constructor(
    private _httpClient: HttpClient,
    private _basicService: BasicService,
    private _dynamicService: DynamicService,
    private _mapService: MapService,
    private _layerListService: LayerListService,
    private _searchService: SearchService
  ) {
    // isDynamic = this._basicService.isActiveForVTU();
  }

  //#region Object

  getListObject(
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    searchKey,
    queryParams?: any
  ) {
    const api = this._dynamicService.getListObject(
      sortBy,
      sortOrder,
      objClassCode,
      objClassSubCode,
      funcModuleCodes,
      searchKey,
      queryParams
    );
    return api;
  }

  getListPagingObject(
    pageIndex,
    pageSize,
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    searchKey,
    modelType: ModelType,
    queryParams?: any
  ) {
    const api =
      modelType === ModelType.Static
        ? this._searchService.searchListPaging(
            objClassCode,
            objClassSubCode,
            pageIndex,
            sortOrder,
            sortBy,
            searchKey,
            queryParams
          )
        : this._dynamicService.getListPagingObject(
            pageIndex,
            pageSize,
            sortBy,
            sortOrder,
            objClassCode,
            objClassSubCode,
            funcModuleCodes,
            searchKey,
            queryParams
          );

    return api;
  }

  getObjectById(
    id,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    modelType: ModelType
  ) {
    const api =
      modelType === ModelType.Static
        ? this._mapService.getFeatureOfLayerById(
            id,
            objClassCode,
            objClassSubCode
          )
        : this._dynamicService.getObjectById(
            id,
            objClassCode,
            objClassSubCode,
            funcModuleCodes
          );

    return api;
  }

  getObjectByListId(listId, layer: LayerEditorModel, modelType: ModelType) {
    const objClassCode = layer.code;

    const api =
      modelType === ModelType.Static
        ? this._mapService.getFeatureOfLayerByListId(listId, layer)
        : this._dynamicService.getObjectByListId(
            listId?.join(','),
            objClassCode
          );

    return api;
  }

  getObjectGroupByParentObjectClassCode(
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    searchKey,
    parentObjClassCode,
    modelType: ModelType
  ) {
    const api =
      modelType === ModelType.Static
        ? this._mapService.getLinkTableByCode(
            objClassCode,
            parentObjClassCode,
            searchKey
          )
        : this._dynamicService.getObjectGroupByParentObjectClassCode(
            parentObjClassCode,
            sortBy,
            sortOrder,
            objClassCode,
            objClassSubCode,
            funcModuleCodes,
            searchKey
          );

    return api;
  }

  createObject(
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    data,
    modelType: ModelType
  ) {
    const api =
      modelType === ModelType.Static
        ? this._mapService.addFeatureToLayer(
            objClassCode,
            objClassSubCode,
            data
          )
        : this._dynamicService.createObject(
            objClassCode,
            objClassSubCode,
            funcModuleCodes,
            data
          );

    return api;
  }

  updateObject(
    id,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    data,
    modelType: ModelType
  ) {
    const api =
      modelType === ModelType.Static
        ? this._mapService.updateFeatureToLayer(
            objClassCode,
            objClassSubCode,
            id,
            data
          )
        : this._dynamicService.updateObject(
            id,
            objClassCode,
            objClassSubCode,
            funcModuleCodes,
            data
          );

    return api;
  }

  deleteObject(
    id,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    modelType: ModelType
  ) {
    const api =
      modelType === ModelType.Static
        ? this._mapService.deleteFeatureFromLayer(
            objClassCode,
            objClassSubCode,
            id
          )
        : this._dynamicService.deleteObject(
            id,
            objClassCode,
            objClassSubCode,
            funcModuleCodes
          );

    return api;
  }

  exportDrawSearchDataToExcel(
    ids: string[],
    layerData: LayerEditorModel,
    modelType: ModelType
  ) {
    const api =
      modelType === ModelType.Static
        ? this._mapService.exportDrawSearchDataToExcel(ids, layerData)
        : this._dynamicService.exportExcelByListId(
            ids.join(','),
            layerData.code
          );
    return api;
  }

  exportExcelByObjClassCode(
    objClassCode,
    objClassSubCode,
    searchKey,
    modelType: ModelType,
    queryParams?: any
  ) {
    const api =
      modelType === ModelType.Static
        ? this._mapService.exportAttributeSearchDataToExcel(
            objClassCode,
            objClassSubCode,
            searchKey
          )
        : this._dynamicService.exportExcelByObjClassCode(
            objClassCode,
            searchKey,
            queryParams
          );

    return api;
  }

  importExcelByObjClassCode(
    objClassCode,
    objClassSubCode,
    formData: FormData,
    modelType: ModelType
  ) {
    const api =
      modelType === ModelType.Static
        ? this._mapService.importFeatureByExcelToLayer(
            objClassCode,
            objClassSubCode,
            formData.get('file')
          )
        : this._dynamicService.importExcelByObjClassCode(
            objClassCode,
            formData
          );

    return api;
  }

  //#endregion

  //#region Object Field

  getListPagingObjectField(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    objClassCode = '',
    objClassSubCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT_FIELD)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this._httpClient.get(url);
  }

  getListPagingObjectFieldByCode(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    objClassCode = '',
    objClassSubCode = '',
    level = '1',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT_FIELD_BY_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes)
      .replace('{level}', level);
    return this._httpClient.get(url);
  }

  getListObjectField(
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    enable,
    isView = true,
    modelType: ModelType
  ) {
    // const api =
    //   modelType === ModelType.Static
    //     ? this._layerListService.getLayerFields(objClassCode, objClassSubCode)
    //     : isView
    //     ? this._dynamicService.getListViewObjectField(
    //         sortBy,
    //         sortOrder,
    //         objClassCode,
    //         enable
    //       )
    //     : this._dynamicService.getListObjectField(
    //         sortBy,
    //         sortOrder,
    //         objClassCode,
    //         objClassSubCode,
    //         funcModuleCodes
    //       );

    const api = this._layerListService.getLayerFields(objClassCode, objClassSubCode)

    return api;
  }

  getListObjectFieldByModelType(
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    enable,
    isView = true,
    modelType: ModelType
  ) {
    // const api = isView
    //   ? modelType === ModelType.Static
    //     ? this._layerListService.getLayerFields(objClassCode, objClassSubCode)
    //     : this._dynamicService.getListViewObjectField(
    //         sortBy,
    //         sortOrder,
    //         objClassCode,
    //         enable
    //       )
    //   : this._layerListService.getLayerFields(objClassCode, objClassSubCode);

    return this._layerListService.getLayerFields(objClassCode, objClassSubCode);
  }

  createObjectField(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL.concat(DynamicConstant.CRUD_OBJECT_FIELD);
    return this._httpClient.post(url, data);
  }

  updateObjectField(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_FIELD)
      .concat(`/${data.id}`);
    return this._httpClient.put(url, data);
  }

  deleteObjectField(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_FIELD)
      .concat(`/${id}`);
    return this._httpClient.delete(url);
  }

  //#endregion

  //#region View Object Field

  getListPagingViewObjectField(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    objClassCode = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_VIEW_OBJECT_FIELD)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{objClassCode}', objClassCode);
    return this._httpClient.get(url);
  }

  getListPagingViewObjectFieldByCode(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    objClassCode = '',
    level = '1'
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_VIEW_OBJECT_FIELD_BY_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{objClassCode}', objClassCode)
      .replace('{level}', level);
    return this._httpClient.get(url);
  }

  getListViewObjectField(
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    enable,
    modelType: ModelType
  ) {
    // const api =
    //   modelType === ModelType.Static
    //     ? this._layerListService.getLayerFields(objClassCode, objClassSubCode)
    //     : this._dynamicService.getListViewObjectField(
    //         sortBy,
    //         sortOrder,
    //         objClassCode,
    //         enable
    //       );
          
    const api = this._layerListService.getLayerFields(objClassCode, objClassSubCode);

    return api;
  }

  createViewObjectField(data: ObjFieldDynViewModel) {
    const url = this._DYNAMIC_API_URL.concat(
      DynamicConstant.CRUD_VIEW_OBJECT_FIELD
    );
    return this._httpClient.post(url, data);
  }

  updateViewObjectField(data: ObjFieldDynViewModel) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_FIELD)
      .concat(`/${data.id}`);
    return this._httpClient.put(url, data);
  }

  deleteViewObjectField(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_FIELD)
      .concat(`/${id}`);
    return this._httpClient.delete(url);
  }

  //#endregion

  //#region Object Class

  getListPagingObjectClass(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_OBJECT_CLASS)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this._httpClient.get(url);
  }

  getListPagingObjectClassByCode(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT_CLASS_BY_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this._httpClient.get(url);
  }

  getListObjectClass(
    sortBy,
    sortOrder,
    code,
    subCode,
    funcModuleCodes,
    modelType: ModelType
  ) {
    // const api =
    //   modelType === ModelType.Static
    //     ? this._layerListService.getObjClassByCodeAndSubCode(code, subCode)
    //     : this._dynamicService.getListObjectClass(
    //         sortBy,
    //         sortOrder,
    //         code,
    //         subCode,
    //         funcModuleCodes
    //       );
    const api = this._layerListService.getObjClassByCodeAndSubCode(code, subCode);

    return api;
  }

  getListObjectClassByGroup(
    sortBy = 'seqNum',
    sortOrder = 'asc',
    code = '',
    subCode = '',
    funcModuleCodes = '',
    modelType: ModelType
  ) {
    const api =
      modelType === ModelType.Static
        ? this._layerListService.getListByGroup('', funcModuleCodes)
        : this._dynamicService
            .getListObjectClassByGroup(
              sortBy,
              sortOrder,
              code,
              subCode,
              funcModuleCodes
            )
            .pipe(
              map((rs) => {
                const result = rs as ApiReturnModel;
                if (result.code == 0) {
                  const data = result.data as LayerGroupModel[];
                  result.data = data?.map((group) => {
                    group['show'] = group?.show == '0' ? group?.show : '1';
                    group['layerName'] = group?.['name'];
                    return group;
                  });
                }
                return rs;
              })
            );

    return api;
  }

  getObjectClassById(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_CLASS)
      .concat(`/${id}`);
    return this._httpClient.get(url);
  }

  createObjectClass(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL.concat(DynamicConstant.CRUD_OBJECT_CLASS);
    return this._httpClient.post(url, data);
  }

  updateObjectClass(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_CLASS)
      .concat(`/${data.id}`);
    return this._httpClient.put(url, data);
  }

  deleteObjectClass(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_CLASS)
      .concat(`/${id}`);
    return this._httpClient.delete(url);
  }

  //#endregion

  //#region View Object Class

  getListPagingViewObjectClass(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT_CLASS)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this._httpClient.get(url);
  }

  getListPagingViewObjectClassByCode(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_VIEW_OBJECT_CLASS_BY_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this._httpClient.get(url);
  }

  getListViewObjectClass(
    sortBy = 'seqNum',
    sortOrder = 'asc',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_VIEW_OBJECT_CLASS)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this._httpClient.get(url);
  }

  createViewObjectClass(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL.concat(
      DynamicConstant.CRUD_VIEW_OBJECT_CLASS
    );
    return this._httpClient.post(url, data);
  }

  updateViewObjectClass(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_CLASS)
      .concat(`/${data.id}`);
    return this._httpClient.put(url, data);
  }

  deleteViewObjectClass(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_CLASS)
      .concat(`/${id}`);
    return this._httpClient.delete(url);
  }

  //#endregion

  //#region Report

  statistic(data) {
    const api = this._dynamicService.statistic(data);
    return api;
  }

  //#endregion
}

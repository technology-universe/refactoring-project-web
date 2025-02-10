import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import {
  LayerListModel,
  ObjClassEvent,
  ObjTypeModel,
} from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss'],
})
export class ObjClassSelectionComponent implements OnInit {
  //#region Input, Output

  @Output() onSelectedObjClass = new EventEmitter<ObjClassEvent>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listLayers: LayerListModel[] = [];
  reportFormCode: string = '';

  selectedLayerId: string = '';
  selectedLayer: LayerListModel;
  selectedCriteria: string = '';

  listObjTypes: ObjTypeModel[] = [];
  listCriterias: ObjTypeModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'asc';
  sortBy: string = 'name';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _layerListService: LayerListService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.page = data.page ? data.page : 1;
      this.reportFormCode = data.code;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadData(this.searchKey);
  }

  //#endregion

  //#region Data

  loadData(searchKey) {
    this._layerListService
      .getListByFuncCode(
        'FMITDE,FMITDA,FMITDL,FMINSP,FMELM',
        'asc',
        'funcModuleCode',
        searchKey
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listLayers = result.data as LayerListModel[];
            if (this.listLayers[0]) {
              this.selectedLayer = this.listLayers[0];
              this.selectedLayerId = this.selectedLayer.id;
              let data = {
                objClass: this.selectedLayer,
              } as ObjClassEvent;
              this.onSelectedObjClass.emit(data);
            }
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
    this.changeUrl();
  }

  //#endregion

  //#region Event

  handleSelect(layer: LayerListModel) {
    this.selectedLayer = layer;
    this.selectedLayerId = layer.id;
    this.changeUrl();
    //publish event
    let data = {
      objClass: this.selectedLayer,
    } as ObjClassEvent;
    this.onSelectedObjClass.emit(data);
  }

  //#endregion

  //#region Method

  changeUrl() {
    this._basicService.setParamsURL({
      code: this.reportFormCode,
      page: this.page,
      searchKey: this.searchKey,
    });
  }

  checkActiveLayerlist(layer: LayerListModel) {
    if (this.selectedLayer) {
      if (layer.subCode) {
        if (
          this.selectedLayer.code == layer.code &&
          this.selectedLayer.subCode == layer.subCode
        )
          return true;
        else return false;
      } else {
        if (this.selectedLayer.code == layer.code) return true;
        else return false;
      }
    } else return false;
  }

  changePage($event) {
    this.page = $event as number;
    this.changeUrl();
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.changeUrl();
    this.loadData(this.searchKey);
  }

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  //#endregion
}

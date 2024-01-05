import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import {
  ObjTypeModel,
  ObjClassEvent,
} from '../../shared/models/criteria-config.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TABLE_STATUS, TableStatus } from '@app/shared/enums/table-status.enum';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss'],
})
export class ObjClassSelectionComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  @Output() onSelectedObjClass = new EventEmitter<ObjClassEvent>();

  listLayers: LayerListModel[] = [];
  get listShowingLayers(): LayerListModel[] {
    return this.listLayers?.filter(
      (layer) =>
        this.tableStatus === '' ||
        this.tableStatus.includes(layer?.tableStatus?.code)
    );
  }

  private readonly _FUNC_MODULE_CODES = [
    FuncModuleCode.FMITDE,
    FuncModuleCode.FMITDA,
    FuncModuleCode.FMITDAE,
    FuncModuleCode.FMITDL,
    FuncModuleCode.FMINSP,
    FuncModuleCode.FMITCA,
  ];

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

  // status
  tableStatus: string = TABLE_STATUS[0].code;
  selectedStatusName: string = TABLE_STATUS[0].name;
  selectedStatusCode: string = TABLE_STATUS[0].code;
  showStatusData: any[] = TABLE_STATUS;

  constructor(
    private authService: AuthService,
    public routerService: Router,
    public activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    private basicService: BasicService,
    public layerListService: LayerListService,
    public translate: TranslateService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.page = data.page ? data.page : 1;
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "searchKey",
    //   value: this.searchKey
    // },{
    //   key: "page",
    //   value: this.page
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.basicService.setParamsURL({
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

  loadData() {
    this.layerListService
      .getListByFuncCodeV2(
        this._FUNC_MODULE_CODES.join(','),
        'asc',
        'funcModuleCode',
        this.searchKey,
        this.tableStatus
      )
      // this.layerListService
      //   .getListByFuncCode(
      //     this._FUNC_MODULE_CODES.join(','),
      //     'asc',
      //     'funcModuleCode',
      //     this.searchKey
      //   )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listLayers = result.data as LayerListModel[];

            const selectedLayer = this.listLayers.find(
              (layer) => layer.code === this.selectedLayer?.code
            );
            if (selectedLayer) {
              this.selectedLayer = selectedLayer;
              this.selectedLayerId = selectedLayer.id;
              const data = {
                objClass: selectedLayer,
              } as ObjClassEvent;
              this.onSelectedObjClass.emit(data);
            } else {
              this.onSelectedObjClass.emit();
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    this.changeUrl();
  }

  changePage($event) {
    this.page = $event as number;
    this.changeUrl();
  }

  onSelect(layer: LayerListModel) {
    this.selectedLayer = layer;
    this.selectedLayerId = layer.id;
    this.changeUrl();
    //publish event
    let data = {
      objClass: this.selectedLayer,
    } as ObjClassEvent;
    this.onSelectedObjClass.emit(data);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.changeUrl();
    this.loadData();
  }

  checkAvatarUrl(str: string) {
    if (!str) return;

    try {
      const url = new URL(str);
      return true;
    } catch (error) {
      return false;
    }
  }

  selectedStatusRow(item: any) {
    this.selectedStatusName = item.name;
    this.selectedStatusCode = item.code;
    if (item.code == TableStatus.NotCreated) {
      // chưa tạo bảng
      this.tableStatus = TableStatus.NotCreated;
    } else if (item.code == TableStatus.CreatedAndUpdated) {
      // đã tạo bảng
      this.tableStatus = TableStatus.CreatedAndUpdated;
    } else {
      // chờ cập nhật
      this.tableStatus = `${TableStatus.AddingColumn},${TableStatus.DeletingColumn}`;
    }

    // this.loadData();
  }
}

import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import {
  LayerListModel,
  LayerFieldsModel,
} from '@shared/models/layerlist.model';
import { UpdateComponent } from './update/update.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { ConstraintConfigComponent } from './constraint-config/constraint-config.component';
import { ObjFieldV2Model } from '@app/shared/models/main.model';

@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss'],
})
export class ObjFieldConfigComponent implements OnInit {
  //#region Input, Output

  @Input()
  set listObjField(value: ObjFieldV2Model[]) {
    this._listObjField = value;
  }
  get listObjField(): ObjFieldV2Model[] {
    return this._listObjField ?? [];
  }

  //#endregion

  //#region Variable

  private _listObjField: ObjFieldV2Model[];

  //#endregion

  @ViewChild(SearchboxComponent) _searchbox: SearchboxComponent;
  @ViewChild(UpdateComponent) _updateModal: UpdateComponent;
  @ViewChild(ConstraintConfigComponent)
  _constraintConfigModal: ConstraintConfigComponent;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  //url
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  searchKey: string = '';
  //pagination
  pageSize: number = 10;
  page: number = 1;

  selectedLayer: LayerListModel;
  layerAttributes: LayerFieldsModel[] = [];
  isShowLoading: boolean = false;
  constructor(
    public authService: AuthService,
    public activatedRoute: ActivatedRoute,
    public layerListService: LayerListService,
    public toast: ToastrService,
    public translate: TranslateService,
    public basicService: BasicService
  ) {}

  ngOnInit(): void {}

  onSubscribeSelectedLayer(layer: LayerListModel) {
    this.selectedLayer = layer;
    this.page = 1;
    this.searchKey = '';
    this._searchbox.refresh();
    this.getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey
    );
  }

  getList(layerCode: string, layerSubCode: string, searchKey: string) {
    this.isShowLoading = true;
    this.layerListService
      .getLayerFieldsWithSearch(layerCode, layerSubCode, searchKey)
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.layerAttributes = result.data as LayerFieldsModel[];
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

  search($event) {
    this.searchKey = $event.search_string;
    this.page = 1;
    this.getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey
    );
  }

  openUpdateFieldName(objField: LayerFieldsModel) {
    this._updateModal.open(objField);
  }

  openConstraintConfigModal(objField: LayerFieldsModel) {
    this._constraintConfigModal.open(this.selectedLayer, objField);
  }

  onUpdateSuccess() {
    this.getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey
    );
  }

  openCreateModal() {
    this._updateModal.open(null);
  }
}

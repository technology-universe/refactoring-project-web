import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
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
import { ObjClassV2Model, ObjFieldV2Model } from '@app/shared/models/main.model';

@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss'],
})
export class ObjFieldConfigComponent implements OnInit {
  //#region Input, Output

  @Input()
  set objClass(value: ObjClassV2Model) {
    this._objClass = value;
  }
  get objClass() {
    return this._objClass;
  }  
  @Input()
  set listObjField(value: ObjFieldV2Model[]) {
    this._listObjField = value;
  }
  get listObjField(): ObjFieldV2Model[] {
    return this._listObjField ?? [];
  }

  @Output() onCreate = new EventEmitter();
  @Output() onUpdate = new EventEmitter<ObjFieldV2Model>();
  @Output() onDelete = new EventEmitter<string>();
  @Output() onSelected = new EventEmitter<ObjFieldV2Model>();
  @Output() onConstraintConfig = new EventEmitter<ObjFieldV2Model>();

  //#endregion

  //#region Variable

  private _objClass: ObjClassV2Model;
  private _listObjField: ObjFieldV2Model[];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  searchKey: string = '';
  page: number = 1;
  pageSize: number = 10;

  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Hook

  ngOnInit(): void {}

  //#endregion

  // onSubscribeSelectedLayer(layer: LayerListModel) {
  //   this.selectedLayer = layer;
  //   this.page = 1;
  //   this.searchKey = '';
  //   this._searchbox.refresh();
  //   this.getList(
  //     this.selectedLayer.code,
  //     this.selectedLayer.subCode,
  //     this.searchKey
  //   );
  // }

  // getList(layerCode: string, layerSubCode: string, searchKey: string) {
  //   this.isShowLoading = true;
  //   this.layerListService
  //     .getLayerFieldsWithSearch(layerCode, layerSubCode, searchKey)
  //     .subscribe(
  //       (rs) => {
  //         this.isShowLoading = false;
  //         let result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           this.layerAttributes = result.data as LayerFieldsModel[];
  //         } else {
  //           if (!this.authService.checkInvalidResponse(result))
  //             this.toast.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         this.toast.error(error.message);
  //       }
  //     );
  // }

  // onUpdateSuccess() {
  //   this.getList(
  //     this.selectedLayer.code,
  //     this.selectedLayer.subCode,
  //     this.searchKey
  //   );
  // }

  //#region Event

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this.page = 1;
  }

  handleConstraintConfig($event) {
    const data = $event as ObjFieldV2Model;
    if (!data) return;

    this.onConstraintConfig.emit(data);
    // this._constraintConfigModal.open(this.selectedLayer, objField);
  }

  handleCreate() {
    this.onCreate.emit();
  }

  handleUpdate($event) {
    const data = $event as ObjFieldV2Model;
    if (!data) return;

    this.onUpdate.emit(data);
    // this._updateModal.open(objField);
  }

  //#endregion
}

import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import {
  ApiReturnModel,
  MapClickedModel,
  ShapeModel,
} from '@shared/models/global.model';
import { Map, View } from 'ol';
import { VectorImage, Tile, Image } from 'ol/layer';
import TileSource from 'ol/source/Tile';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Draw } from 'ol/interaction';
import { MapService } from '@app/core/map/services/map.service';
import { Point } from 'ol/geom';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { DrawType } from '@app/core/map/enums/drawType';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import {
  ChildTableModel,
  LayerListModel,
} from '@app/shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ShapeModel as DocumentShapeModel } from '@app/pages/major-handling/shared/models/document.model';
import ImageSource from 'ol/source/Image';
import { ParamService } from '@app/core/services/system/param.service';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { ParamModel } from '@app/shared/models/param.model';

@Component({
  selector: 'data-apprasal-maps',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class MapAppraisalComponent implements AfterViewInit {
  //#region Input, Output

  @Input() set fillingInputShape(value: ShapeModel) {
    this._zoomToFeature(value, this._drawCreateLayer);
  }
  @Input() existShape: ShapeModel;
  @Input() linkData: ChildTableModel;
  @Input() isDetail: boolean;
  @Output() onMapClicked = new EventEmitter<DocumentShapeModel>();
  @ViewChild('map') private _mapElementRef?: ElementRef;
  @Input()
  get coord(): any {
    return this._coord;
  }
  set coord(value: any) {
    if (value != null) {
      const shape = new ShapeModel();
      shape.coordinates = value;
      shape.type = DrawType.Point;
      this._zoomToFeature(shape, this._drawExistLayer);
    }
  }

  @Input()
  get isEdit(): any {
    return this._isEdit;
  }
  set isEdit(data) {
    if (data != null) {
      this._isEditing = data;
      if (!data) this._abortCreateDrawInteraction();
      else this._registryCreateDrawInteraction();
    }
  }

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#region Variable (Map)

  private _map: Map;
  private _view: View;
  private _districtTileLayer: Image<ImageSource>;
  private _wardTileLayer: Image<ImageSource>;
  private _districtVectorImageLayer: VectorImage<VectorSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _drawCreateLayer: VectorLayer<VectorSource>;
  private _drawExistLayer: VectorLayer<VectorSource>;
  private _drawCreate: Draw;

  //#endregion

  //#region Variable (Layer)

  childLayer: LayerListModel = new LayerListModel();
  private _coord = null;
  private _isEdit: any = null;
  private _isEditing: boolean = false;

  domainId: string;
  provinceId: string;
  bbox: any;

  //#endregion

  //#endregion

  //#region Constructor

  constructor(
    private _mapService: MapService,
    private _layerListService: LayerListService,
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _paramService: ParamService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this._getParamByCondition();
  }

  //#endregion

  //#region Map

  private _registryView() {
    this._view = this._mapService.initDefaultView();
  }

  private _registryMap() {
    this._map = this._mapService.initDefaultMap(
      this._mapElementRef,
      this._view
    );
  }

  private _registryBaseLayer() {
    this._mapService.getWMTS((WMTSCapabilities) => {
      this._districtTileLayer =
        this._mapService.initDistrictTileLayerByWMTSCapabilities(
          WMTSCapabilities
        );
      this._wardTileLayer =
        this._mapService.initWardTileLayerByWMTSCapabilities(WMTSCapabilities);

      this._districtVectorImageLayer =
        this._mapService.initDistrictVectorImageLayer();
      this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer();

      this._map.addLayer(this._districtTileLayer);
      this._map.addLayer(this._districtVectorImageLayer);
      this._map.addLayer(this._wardTileLayer);
      this._map.addLayer(this._wardVectorImageLayer);
    });
  }

  private _registryFunctionLayer() {
    this._drawCreateLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_LAYER_STYLE
    );
    this._drawExistLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_EXIST_LAYER_STYLE
    );

    this._drawCreateLayer.unset('maxResolution');
    this._drawExistLayer.unset('maxResolution');

    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawExistLayer);
  }

  private _registryFunctionLayerEvent() {
    const drawCreateSource = this._drawCreateLayer.getSource();
    drawCreateSource.on('addfeature', (event) => {
      const feature = event.feature;
      const geometry = feature.getGeometry();
      const point = geometry as Point;
      const coordinate = point.getCoordinates();
      const districtVectorImageSource =
        this._districtVectorImageLayer.getSource();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const districtProperties = this._mapService.getDistrictPropertiesFeature(
        districtVectorImageSource,
        coordinate
      );
      const wardProperties = this._mapService.getWardPropertiesFeature(
        wardVectorImageSource,
        coordinate
      );

      const result: DocumentShapeModel = {
        distWard: {
          district: districtProperties,
          ward: wardProperties,
        },
        coord: coordinate,
        type: DrawType.Point,
      };

      this.onMapClicked.emit(result);

      // Hạn chế số lượng Feature tối đa của lớp drawCreateLayer là 1
      const features = drawCreateSource.getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          drawCreateSource.removeFeature(element);
        });
      }
    });

    const drawExistSource = this._drawExistLayer.getSource();
    drawExistSource.on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp drawExistLayer là 1
      const features = drawExistSource.getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          drawExistSource.removeFeature(element);
        });
      }
    });
  }

  private _registryCreateDrawInteraction() {
    const drawSource = this._drawCreateLayer?.getSource();
    if (!drawSource) return;

    const shapeType = DrawType.Point;
    this._drawCreate = this._mapService.initDrawInteraction(
      drawSource,
      shapeType
    );
    this._map.addInteraction(this._drawCreate);
  }

  private _abortCreateDrawInteraction() {
    this._drawCreateLayer?.getSource()?.clear();
    this._map.removeInteraction(this._drawCreate);
    this._drawCreate = undefined;
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  private _getCurrentObjClass(layerCode, layerSubCode) {
    this._layerListService
      .getObjClassByCodeAndSubCode(layerCode, layerSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as LayerListModel[];
            for (let oc of data) {
              if (oc?.code?.toLowerCase() === layerCode?.toLowerCase()) {
                this.childLayer = oc;
                break;
              }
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
  }

  private _getParamByCondition() {
    this.domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
    this._registryView();
    this._registryMap();
    this._registryBaseLayer();
    this._registryFunctionLayer();
    this._registryFunctionLayerEvent();
    if (this._isEditing) {
      this._registryCreateDrawInteraction();
    }
    this._zoomToFeature(this.existShape, this._drawExistLayer);
    this._getCurrentObjClass(this.linkData?.code, this.linkData?.subCode);
    // this._paramService
    //   .getByCondition({
    //     code: 'THAMSO_RANHGIOI',
    //     catParameterCode: 'THAMSO_RANHGIOI',
    //     domainId: this.domainId,
    //   })
    //   .subscribe(
    //     (res: ApiReturnModel) => {
    //       if (res.code !== 0) return;
    //       const data = res.data as ParamModel;
    //       const value = JSON.parse(data.value);
    //       this.bbox = value.bbox;
    //       this.provinceId = value.provinceId;
    //       if (!this.bbox || !this.provinceId) {
    //         this._toastService.error(
    //           'Không tìm thấy thông số cấu hình ranh giới!'
    //         );
    //         return;
    //       }
    //       const center =
    //         decodeURIComponent(value.center)?.split(',')?.length > 1
    //           ? decodeURIComponent(value.center)
    //               .split(',')
    //               .splice(0, 2)
    //               .map(Number)
    //           : [106.7, 11.15];
    //       const wkt = value.wkt ? decodeURIComponent(value.wkt) : undefined;
    //       this._mapService.setWKT(wkt, center);

    //       this._registryView();
    //       this._registryMap();
    //       this._registryBaseLayer();
    //       this._registryFunctionLayer();
    //       this._registryFunctionLayerEvent();
    //       if (this._isEditing) {
    //         this._registryCreateDrawInteraction();
    //       }
    //       this._zoomToFeature(this.existShape, this._drawExistLayer);
    //       this._getCurrentObjClass(this.linkData?.code, this.linkData?.subCode);
    //     },
    //     (error) => {
    //       this._toastService.error(
    //         'Không tìm thấy thông số cấu hình ranh giới!'
    //       );
    //     }
    //   );
  }

  //#endregion

  //#region Method

  private _zoomToFeature(shape: ShapeModel, layer: VectorLayer<VectorSource>) {
    if (!shape?.coordinates || !layer) return;

    const drawCreateSource = layer.getSource();
    if (!drawCreateSource) return;

    const point = new Point(shape.coordinates);
    const feature = this._mapService.initFeature(point);
    if (!feature) return;

    drawCreateSource.addFeature(feature);

    const maxResolution = layer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this._mapService.goTo(this._view, shape.coordinates, Math.ceil(zoom));
  }

  //#endregion
}

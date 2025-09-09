import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import { PopupComponent } from './popup/popup.component';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Image, Tile, VectorImage } from 'ol/layer';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import TileSource from 'ol/source/Tile';
import { MapService } from '@app/core/map/services/map.service';
import { Feature, Map, View } from 'ol';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { Subscription } from 'rxjs';
import { Point } from 'ol/geom';
import { Icon, Style } from 'ol/style';
import { Coordinate } from 'ol/coordinate';
import ImageSource from 'ol/source/Image';
import { environment } from '@env/environment';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class MapComponent implements OnDestroy, AfterViewInit {
  //#region Input, Output

  @ViewChild('map', { static: false }) private _mapElementRef?: ElementRef;
  @ViewChild(PopupComponent) private _popupComponent: PopupComponent;

  //#endregion

  //#region Variable

  //#region Variable (Map)

  private _map: Map;
  private _view: View;
  private _wardTileLayer: Image<ImageSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _singleSelectedLayer: VectorLayer<VectorSource>;
  private _singleHighlightLayer: VectorLayer<VectorSource>;

  //#endregion

  //#region Variable (Layer)

  private readonly MAX_ZOOM = !isNaN(Number(environment.MAX_ZOOM))
    ? Number(environment.MAX_ZOOM)
    : 10;

  private _extendedCode: string = '';
  private _entCode: string = '';
  private _selectionDataLayer: LayerListModel = new LayerListModel();

  //#endregion

  //#region Variable (Subcriptions)

  private _subscriptions: Subscription[] = [];

  //#endregion

  //#endregion

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _extendedManagementService: ExtendedManagementService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _mapService: MapService
  ) {
    const activatedRouteSub = this._activatedRoute.params.subscribe(
      (params) => {
        this._extendedCode = params.extendedCode;
        this._entCode = params.entCode;
        this._getBaseEntByCode(this._entCode);
      }
    );
    this._subscriptions.push(activatedRouteSub);
  }

  ngAfterViewInit(): void {
    this._registryView();
    this._registryMap();
    this._registryMapEvent();
    this._registryBaseLayer();
    this._registryFunctionLayer();
    this._registryFunctionLayerEvent();
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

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

  private _registryMapEvent() {
    this._map.on('click', (event) => {
      const resolution = this._view.getResolution();
      const pixel = event.pixel;
      const featureLikes = this._map.getFeaturesAtPixel(pixel);
      const features = featureLikes as Feature[];
      if (!features?.length) return;

      for (const feature of features) {
        // Không đánh dấu lớp Phường/xã
        const isWardFeature = this._wardVectorImageLayer
          .getSource()
          .hasFeature(feature);
        if (isWardFeature) continue;

        const dataId = feature.getProperties()['Id'];
        const dataCode = feature.getProperties()['Code'];
        if (!dataId) continue;

        const maxResolution =
          this._selectionDataLayer.vectorImageLayer.getMaxResolution();
        if (resolution > maxResolution) continue;

        this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
        this._mapService.addFeature(
          this._singleHighlightLayer?.getSource(),
          feature
        );

        this._getDataFromExtended(dataCode, this._extendedCode);

        break;
      }
    });
  }

  private _registryBaseLayer() {
    this._mapService.getWMTS((WMTSCapabilities) => {
      this._wardTileLayer =
        this._mapService.initWardTileLayerByWMTSCapabilities(WMTSCapabilities);
      this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer();
      this._map.addLayer(this._wardTileLayer);
      this._map.addLayer(this._wardVectorImageLayer);
    });
  }

  // private _registryDataLayer(layer: LayerListModel) {
  //   const tileSource = this._mapService.initTileWMSSourceByCode(layer.codeOnDb);
  //   const tileLayer = this._mapService.initTileLayer(tileSource);
  //   const vectorSource = this._mapService.initVectorSourceByCode(layer.codeOnDb);
  //   const vectorImageLayer = this._mapService.initVectorImageLayer(vectorSource);
  //   vectorSource.once('featuresloadend', event => {
  //     vectorImageLayer.setMaxResolution(tileLayer.getMaxResolution());

  //     const features = this._selectionDataLayer.vectorImageLayer.getSource().getFeatures();
  //     const feature = features.find(element => element.getProperties()['Code'] === this._entCode || element.getProperties()['BusinessCode'] === this._entCode);
  //     const geometry = feature.getGeometry();
  //     const drawType = geometry.getType();
  //     const extent = geometry.getExtent();
  //     const coordinate = drawType === DrawType.Point ? [extent[0], extent[1]] : [(extent[0] + extent[2]) / 2, (extent[1], extent[3]) / 2];
  //     const resolution = vectorImageLayer.getMaxResolution();
  //     const zoom = this._view.getZoomForResolution(resolution);
  //     this._singleHighlightLayer.getSource().addFeature(feature);
  //     this._mapService.goTo(this._view, coordinate, Math.ceil(zoom));
  //   });

  //   layer.tileLayer = tileLayer;
  //   layer.vectorImageLayer = vectorImageLayer;

  //   this._map.addLayer(tileLayer);
  //   this._map.addLayer(vectorImageLayer);
  // }

  private _registryFunctionLayer() {
    this._singleHighlightLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE
    );
    this._singleSelectedLayer = this._mapService.initVectorLayer(
      new VectorSource()
    );

    this._map.addLayer(this._singleSelectedLayer);
    this._map.addLayer(this._singleHighlightLayer);
  }

  private _registryFunctionLayerEvent() {
    this._singleHighlightLayer.getSource().on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightLayer.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          this._singleHighlightLayer.getSource().removeFeature(element);
        });
      }
    });

    this._singleSelectedLayer.getSource().on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleSelectedLayer là 1
      const features = this._singleSelectedLayer.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          this._singleSelectedLayer.getSource().removeFeature(element);
        });
      }
    });
  }

  private _registryFeature(data: any, layer: LayerListModel) {
    const singleHighlightLayerSource = this._singleHighlightLayer.getSource();
    const singleSelectedLayerSource = this._singleSelectedLayer.getSource();
    if (!singleSelectedLayerSource) return;

    const coordinatesStringArr = data.shapeCoords.split(',').map(Number);
    const coordinates = coordinatesStringArr as Coordinate;
    if (!coordinates) return;

    const geometry = new Point(coordinates);
    const singleHighlightFeature = this._mapService.initFeature(geometry);
    const singleSelectedFeature = this._mapService.initFeature(geometry);
    singleSelectedFeature.setStyle(
      new Style({
        image: new Icon({
          src: layer.iconUrl,
          // scale: layer.funcModuleCode === 'FMITDA' ? 1 : 0.08,
        }),
      })
    );
    singleHighlightLayerSource.addFeature(singleHighlightFeature);
    singleSelectedLayerSource.addFeature(singleSelectedFeature);
    this._focusOnSingleFeature(singleSelectedFeature);
  }

  //#endregion

  //#region Event

  handleClosePopupData($event) {
    this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
  }

  handleBack($event) {
    this._basicService.backToPreviousPage(
      `data-management/extended/${this._extendedCode}`
    );
  }

  //#endregion

  //#region Data

  private _getBaseEntByCode(entCode: string) {
    this._extendedManagementService.getBaseEntByBusinessCode(entCode).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const selectionEnterprise = result.data;
          this._getDataLayerFromBaseEnt(
            selectionEnterprise.objClass.code,
            selectionEnterprise.objClass.subCode,
            selectionEnterprise
          );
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

  private _getDataLayerFromBaseEnt(
    objClassCode: string,
    objClassSubCode: string,
    selectionEnterprise: any
  ) {
    this._extendedDataService
      .getObjClassByCodeAndSubCode(objClassCode, objClassSubCode)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._selectionDataLayer = result.data[0];
            // this._registryDataLayer(this._selectionDataLayer);
            this._registryFeature(
              selectionEnterprise,
              this._selectionDataLayer
            );
            this._getDataFromExtended(this._entCode, this._extendedCode);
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

  private _getDataFromExtended(code, layerCode) {
    this._mapService.getFeatureOfLayerByCode(code, layerCode, '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const extendedData = result.data?.length ? result.data[0] : null;

          const data = {
            dataLayer: this._selectionDataLayer,
            extendedCode: this._extendedCode,
          };

          this._popupComponent.open(extendedData, data);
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

  //#endregion

  //#region Method

  private _focusOnSingleFeature(feature: Feature) {
    if (!feature) return;

    const geometry = feature.getGeometry();
    const extent = geometry.getExtent();
    const coordinate = this._mapService.getCenterCoordinate(extent);
    // const maxResolution = this._singleHighlightLayer.getMaxResolution();
    // const currentZoom = this._view.getZoom();
    // const zoom = this._view.getZoomForResolution(maxResolution);
    // this._mapService.goTo(this._view, coordinate, Math.ceil(currentZoom > zoom ? currentZoom : zoom));
    this._mapService.goTo(this._view, coordinate, this.MAX_ZOOM);
  }

  //#endregion
}

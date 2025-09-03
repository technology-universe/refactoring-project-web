import Feature from 'ol/Feature';
import GeoJSON from 'ol/format/GeoJSON';
import Map from 'ol/Map';
import {
  Circle as CircleStyle,
  Fill,
  Icon,
  Stroke,
  Style,
  Text,
} from 'ol/style';
import ClusterSource from 'ol/source/Cluster';
import VectorSource from 'ol/source/Vector';
import { Geometry, LineString, Point, Polygon } from 'ol/geom';
import { Vector as VectorLayer } from 'ol/layer';
import { createEmpty, extend, getHeight, getWidth, isEmpty } from 'ol/extent';
import monotoneChainConvexHull from 'monotone-chain-convex-hull';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { SRID } from '../constants/srid.const';
import { LayerListModel } from '@app/shared/models/layerlist.model';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root',
})
export class MapClusterService {
  private readonly WORK_SPACE_NAME = environment.GEOSERVER_WORK_SPACE_NAME;
  private readonly GEOSERVER_OWS_API_URL =
    environment.GEOSERVER_URL + this.WORK_SPACE_NAME + '/ows';
  private readonly PROJCS_NAME = SRID.VN2000.project;
  // private readonly MIN_RESOLUTION = !isNaN(Number(environment.MIN_RESOLUTION))
  //   ? Number(environment.MIN_RESOLUTION)
  //   : 25;
  // private readonly MAX_RESOLUTION = !isNaN(Number(environment.MAX_RESOLUTION))
  //   ? Number(environment.MAX_RESOLUTION)
  //   : 25;
  private readonly DEFAULT_DISTANCE_CLUSTER = !isNaN(
    Number(environment.DEFAULT_DISTANCE_CLUSTER)
  )
    ? Number(environment.DEFAULT_DISTANCE_CLUSTER)
    : 25;

  map: Map;
  layers: LayerListModel[] = [];
  circleDistanceMultiplier = 1;
  circleFootSeparation = 28;
  circleStartAngle = Math.PI / 2;

  convexHullFill = new Fill({
    color: 'rgba(255, 153, 0, 0.4)',
  });
  convexHullStroke = new Stroke({
    color: 'rgba(204, 85, 0, 1)',
    width: 1.5,
  });
  outerCircleFill = new Fill({
    color: 'rgba(255, 153, 102, 0.3)',
  });
  innerCircleFill = new Fill({
    color: 'rgba(255, 165, 0, 0.7)',
  });
  textFill = new Fill({
    color: '#fff',
  });
  textStroke = new Stroke({
    color: 'rgba(0, 0, 0, 0.6)',
    width: 3,
  });
  innerCircle = new CircleStyle({
    radius: 14,
    fill: this.innerCircleFill,
  });
  outerCircle = new CircleStyle({
    radius: 20,
    fill: this.outerCircleFill,
  });
  // darkIcon = new Icon({
  //   src: 'data/icons/emoticon-cool.svg',
  // });
  // lightIcon = new Icon({
  //   src: 'data/icons/emoticon-cool-outline.svg',
  // });

  get domainId() {
    return this._cookieService.get(CacheConst.DOMAIN_ID);
  }

  constructor(private _cookieService: CookieService) {}

  /**
   * Single feature style, users for clusters with 1 feature and cluster circles.
   * @param {Feature} clusterMember A feature from a cluster.
   * @return {Style} An icon style for the cluster member's location.
   */
  clusterMemberStyle(clusterMember: Feature) {
    let layerCodeOnDb = clusterMember?.getId()?.toString()?.split('.')?.[0];
    if (!layerCodeOnDb) {
      const clusterMemberId = clusterMember?.getProperties()?.['Id'];
      const featureInSource = this.vectorSource
        .getFeatures()
        .find(
          (feature) => feature?.getProperties()?.['Id'] === clusterMemberId
        );
      layerCodeOnDb = featureInSource?.getId()?.toString()?.split('.')?.[0];
    }
    const layer = this.layers.find((layer) => layer.codeOnDb === layerCodeOnDb);
    const layerIcon =
      layer?.icon ??
      new Icon({
        src: layer.iconUrl,
        // scale: 0.08,
      });
    if (layer) layer.icon = layerIcon;

    return new Style({
      geometry: clusterMember.getGeometry(),
      // image: clusterMember.get('LEISTUNG') > 5 ? this.darkIcon : this.lightIcon,
      image: layerIcon,
    });
  }

  clickFeature: any;
  clickResolution: any;
  /**
   * Style for clusters with features that are too close to each other, activated on click.
   * @param {Feature} cluster A cluster with overlapping members.
   * @param {number} resolution The current view resolution.
   * @return {Style} A style to render an expanded view of the cluster members.
   */
  clusterCircleStyle(cluster, resolution) {
    if (
      this.map.getView().getZoom() !== this.map.getView().getMaxZoom() &&
      (cluster !== this.clickFeature || resolution !== this.clickResolution)
    ) {
      return;
    }

    const clusterMembers = cluster.get('features');
    if (clusterMembers.length < 2) return;

    const centerCoordinates = cluster.getGeometry().getCoordinates();
    return this.generatePointsCircle(
      clusterMembers.length,
      cluster.getGeometry().getCoordinates(),
      resolution
    ).reduce((styles, coordinates, i) => {
      const point = new Point(coordinates);
      const line = new LineString([centerCoordinates, coordinates]);
      styles.unshift(
        new Style({
          geometry: line,
          stroke: this.convexHullStroke,
        })
      );
      const feature = new Feature({
        ...clusterMembers[i].getProperties(),
        geometry: point,
      });
      styles.push(this.clusterMemberStyle(feature));
      return styles;
    }, []);
  }

  getClusterCircleFeature(clusterMembers, resolution, selectedFeature) {
    return this.generatePointsCircle(
      clusterMembers.length,
      selectedFeature.getGeometry().getCoordinates(),
      resolution
    )
      .map((coordinates, i) => {
        if (selectedFeature.getId() !== clusterMembers[i].getId()) return;
        const point = new Point(coordinates);
        const feature = new Feature({
          ...clusterMembers[i].getProperties(),
          geometry: point,
        });
        return feature;
      })
      .filter(Boolean);
  }

  /**
   * From
   * https://github.com/Leaflet/Leaflet.markercluster/blob/31360f2/src/MarkerCluster.Spiderfier.js#L55-L72
   * Arranges points in a circle around the cluster center, with a line pointing from the center to
   * each point.
   * @param {number} count Number of cluster members.
   * @param {Array<number>} clusterCenter Center coordinate of the cluster.
   * @param {number} resolution Current view resolution.
   * @return {Array<Array<number>>} An array of coordinates representing the cluster members.
   */
  generatePointsCircle(count, clusterCenter, resolution) {
    const circumference =
      this.circleDistanceMultiplier * this.circleFootSeparation * (2 + count);
    let legLength = circumference / (Math.PI * 2); //radius from circumference
    const angleStep = (Math.PI * 2) / count;
    const res = [];
    let angle;

    legLength = Math.max(legLength, 100) * resolution; // Minimum distance to get outside the cluster icon.

    for (let i = 0; i < count; ++i) {
      // Clockwise, like spiral.
      angle = this.circleStartAngle + i * angleStep;
      res.push([
        clusterCenter[0] + legLength * Math.cos(angle),
        clusterCenter[1] + legLength * Math.sin(angle),
      ]);
    }

    return res;
  }

  hoverFeature;
  /**
   * Style for convex hulls of clusters, activated on hover.
   * @param {Feature} cluster The cluster feature.
   * @return {Style} Polygon style for the convex hull of the cluster.
   */
  clusterHullStyle(cluster) {
    if (cluster !== this.hoverFeature) {
      return;
    }
    const originalFeatures = cluster.get('features');
    const points = originalFeatures.map((feature) =>
      feature.getGeometry().getCoordinates()
    );
    return new Style({
      geometry: new Polygon([monotoneChainConvexHull(points)]),
      fill: this.convexHullFill,
      stroke: this.convexHullStroke,
    });
  }

  clusterStyle(feature) {
    const features = feature.get('features');
    if (!features) return [];

    const size = features.length;
    if (size > 1) {
      return [
        new Style({
          image: this.outerCircle,
        }),
        new Style({
          image: this.innerCircle,
          text: new Text({
            text: size.toString(),
            fill: this.textFill,
            stroke: this.textStroke,
          }),
        }),
      ];
    } else {
      const originalFeature = features[0];
      return this.clusterMemberStyle(originalFeature);
    }
  }

  vectorSource = new VectorSource({
    format: new GeoJSON(),
  });

  clusterSource = new ClusterSource({
    // attributions:
    //   'Data: <a href="https://www.data.gv.at/auftritte/?organisation=stadt-wien">Stadt Wien</a>',
    distance: this.DEFAULT_DISTANCE_CLUSTER,
    source: this.vectorSource,
  });

  // Layer displaying the convex hull of the hovered cluster.
  clusterHulls = new VectorLayer({
    source: this.clusterSource,
    style: this.clusterHullStyle.bind(this),
    zIndex: 10000,
  });

  // Layer displaying the clusters and individual features.
  clusters = new VectorLayer({
    source: this.clusterSource,
    style: this.clusterStyle.bind(this),
    // maxResolution: this.MAX_RESOLUTION,
    // minResolution: this.MIN_RESOLUTION,
    zIndex: 10000,
  });

  // Layer displaying the expanded view of overlapping cluster members.
  clusterCircles = new VectorLayer({
    source: this.clusterSource,
    style: this.clusterCircleStyle.bind(this),
    zIndex: 10000,
  });

  resetClusterSource(layerCodes: string[]) {
    if (!layerCodes?.length) {
      this.vectorSource.clear();
      return;
    }
    const typeName = layerCodes
      ?.map((code) => this.WORK_SPACE_NAME + ':' + code)
      ?.join(',');
    const url = `${this.GEOSERVER_OWS_API_URL}?service=WFS&version=1.1.0&request=GetFeature&typename=${typeName}&outputFormat=application/json&srsname=${this.PROJCS_NAME}&CQL_FILTER=DomainId='${this.domainId}'`;
    this.vectorSource.setUrl(url);
    this.vectorSource.refresh();
    this.clusterSource.setDistance(
      layerCodes?.length > 1 ? 0 : this.DEFAULT_DISTANCE_CLUSTER
    );
  }

  refreshClusterSource() {
    this.vectorSource.refresh();
  }

  addFeatures(features: Feature[]) {
    this.vectorSource.addFeatures(features);
    this.clusterSource.addFeatures(features);
    // this.vectorSource.refresh();
  }

  removeFeatures(features: Feature[]) {
    features.forEach((feature) => {
      this.vectorSource.removeFeature(feature);
      this.clusterSource.removeFeature(feature);
    });
    // this.vectorSource.refresh();
  }

  importClusterLayerToMap(map: Map) {
    map.addLayer(this.clusterHulls);
    map.addLayer(this.clusters);
    map.addLayer(this.clusterCircles);
    this.map = map;
    return this.vectorSource;
  }

  importLayerIcons(layers: LayerListModel[]) {
    this.layers = layers ?? [];
  }

  setEventForMap(map: Map) {
    map.on('pointermove', (event) => {
      this.clusters.getFeatures(event.pixel).then((features) => {
        if (features[0] !== this.hoverFeature) {
          // Display the convex hull on hover.
          this.hoverFeature = features[0];
          this.clusterHulls.setStyle(this.clusterHullStyle.bind(this));
          // Change the cursor style to indicate that the cluster is clickable.
          map.getTargetElement().style.cursor =
            this.hoverFeature && this.hoverFeature.get('features').length > 1
              ? 'pointer'
              : '';
        }
      });
    });

    map.on('click', (event) => {
      this.clusters.getFeatures(event.pixel).then((features) => {
        if (features.length > 0) {
          const clusterMembers = features[0].get('features');
          if (clusterMembers.length > 1) {
            // Calculate the extent of the cluster members.
            const extent = createEmpty();
            clusterMembers.forEach((feature) =>
              extend(extent, feature.getGeometry().getExtent())
            );
            const view = map.getView();
            const resolution = map.getView().getResolution();
            if (
              view.getZoom() === view.getMaxZoom() ||
              // (getWidth(extent) < resolution && getHeight(extent) < resolution)
              isEmpty(extent)
            ) {
              // Show an expanded view of the cluster members.
              this.clickFeature = features[0];
              this.clickResolution = resolution;
              this.clusterCircles.setStyle(this.clusterCircleStyle.bind(this));
            } else {
              // Zoom to the extent of the cluster members.
              view.fit(extent, { duration: 500, padding: [50, 50, 50, 50] });
            }
          }
        }
      });
    });
  }

  getFeatureById(id: string) {
    let feature: Feature<Geometry>;
    for (const element of this.clusterSource.getFeatures()) {
      const features = element.getProperties()?.features as Feature<Geometry>[];
      feature = features.find((element) => element.get('Id') === id);
      if (feature) break;
    }
    return feature;
  }
}

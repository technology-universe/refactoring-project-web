export interface IMapPoint {
  location: string;
  lat: number;
  lon: number;
}

export interface SketchType {
  "point", "polyline","polygon","circle","rectangle","move","transform","reshape","rectangle-selection","lasso-selection"
}

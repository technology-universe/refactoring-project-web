export enum DrawType {
  Point = 'Point',
  LineString = 'LineString',
  LinearRing = 'LinearRing',
  Polygon = 'Polygon',
  MultiPoint = 'MultiPoint',
  MultiLineString = 'MultiLineString',
  MultiPolygon = 'MultiPolygon',
  GeometryCollection = 'GeometryCollection',
  Circle = 'Circle',
  Box = 'Box', // (Circle + createBox)
  CircleRadius = 'CircleRadius', // (Circle + radius)
  CircleChangeRadius = 'CircleChangeRadius', // (Circle + change input radius)
  PolygonFreehand = 'PolygonFreehand', // (Polygon + freehand: true)
}

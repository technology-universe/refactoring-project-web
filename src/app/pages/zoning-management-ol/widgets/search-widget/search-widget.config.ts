import { DrawType } from '@app/core/map-ol/enums/drawType';

export const SearchWidgetConfig = {
  typeOfSearch: {
    attributes: "search-attributes",
    spatial: "search-spatial"
  },
  shapeTypes: {
    rectangle: DrawType.Box,
    circle: DrawType.Circle,
    radius: DrawType.CircleRadius,
    changeRadius: DrawType.CircleChangeRadius,
    freehand: DrawType.PolygonFreehand,
  },
  notShowingFields: ["StatusUpdAt", "CreatedAt", "UpdatedAt", "ObjectId", "Status", "Shape"]
}
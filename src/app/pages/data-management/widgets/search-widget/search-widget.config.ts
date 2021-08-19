export const SearchWidgetConfig = { 
  typeOfSearch: {
    attributes: "search-attributes",
    spatial: "search-spatial"
  },
  typeOfSearchSpatial: {
    rectangle: "rectangle",
    circle: "circle",
    lasso: "lasso",
    radius: "radius"
  },
  drawPolygonType: {
    click: "click",
    lasso: "freehand",
    hybrid: "hybrid"
  },
  notShowingFields: ["StatusUpdAt", "CreatedAt", "UpdatedAt", "ObjectId", "Id", "Status"]
}
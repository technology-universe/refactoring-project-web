import { Component, OnInit, Input, ElementRef } from '@angular/core';

@Component({
  selector: 'search-layer',
  templateUrl: './search-layer.component.html',
  styleUrls: ['./search-layer.component.scss']
})
export class SearchLayerComponent implements OnInit {
  @Input('flagChange') flagChange: boolean;
  @Input('listData') listData;
  @Input('listMethod') listMethod: {
    "drawPolygon": () => void,
    "clear": () => void,
    "moveTo": (coordinates, zoom) => void
  };
  public active: string;
  public temData = [
    {
      "id": 0,
      "label" : "test",
      "layer": "test",
      "coordinate": [106.76900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 1,
      "label" : "test",
      "layer": "test",
      "coordinate": [106.66900634765626, 11.108971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 2,
      "label" : "test",
      "layer": "test",
      "coordinate": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    }
  ]
  constructor() { }

  ngOnInit(): void {
  }

  changeTab($event) {
    this.active = $event.nextId;
  }
  moveToPoint(id) {
    this.listMethod['moveTo'](this.temData[id]["coordinate"], 14)
  }
}

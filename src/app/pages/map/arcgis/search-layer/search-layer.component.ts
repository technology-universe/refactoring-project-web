import { Component, OnInit, Input, ElementRef, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import * as XLSX from 'xlsx';
@Component({
  selector: 'search-layer',
  templateUrl: './search-layer.component.html',
  styleUrls: ['./search-layer.component.scss']
})
export class SearchLayerComponent implements OnInit {
  @Input('flagChange') flagChange: boolean;
  @Input('listData') listData;
  @Input('listMethod') listMethod: {
    "drawPoint": () => void,
    "drawPolygon": () => void,
    "clear": () => void,
    "moveTo": (coordinates, zoom) => void
  };
  @ViewChild('rt') rt: ElementRef;
  public scrollbarConfig: PerfectScrollbarConfigInterface = {suppressScrollX: false };
  public active: string;
  public temData = [
    {
      "id": 0,
      "label": "test",
      "layer": "test",
      "coordinate": [106.76900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 1,
      "label": "test",
      "layer": "test",
      "coordinate": [106.66900634765626, 11.108971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 2,
      "label": "test",
      "layer": "test",
      "coordinate": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    }
  ]
  constructor() { }

  public ngOnInit(): void {
  }

  public changeTab($event) {
    this.active = $event.nextId;
    if (this.active !== "area") {
      this.listMethod["clear"]()
    }
    console.log(this.rt)
  }
  public moveToPoint(id) {
    this.listMethod['moveTo'](this.temData[id]["coordinate"], 14)
  }
  public exportToFile(fileName: string, element_id: string) {
    if (!element_id) throw new Error('Element Id does not exists');

    const tbl = document.getElementById(element_id);
    const wb = XLSX.utils.table_to_book(tbl);
    console.log(wb)
    XLSX.writeFile(wb, fileName + '.xlsx');
  }
}

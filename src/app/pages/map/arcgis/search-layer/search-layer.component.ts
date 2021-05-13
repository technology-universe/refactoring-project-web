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
    "clear": () => void
  };
  public active: string;
  constructor() { }

  ngOnInit(): void {
  }

  changeTab($event) {
    this.active = $event.nextId;
  }
}

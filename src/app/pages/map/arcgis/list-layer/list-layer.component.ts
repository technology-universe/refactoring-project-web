import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'list-layer',
  templateUrl: './list-layer.component.html',
  styleUrls: ['./list-layer.component.scss']
})
export class ListLayerComponent implements OnInit {
  @Input('flagChange') flagChange;
  @Input('listData') listData;
  @Input('listMethod') listMethod: {
    "changeBasemap": (id) => void,
    "showLayer": (id) => void,
    "addDataLayer": (id) => void
  };

  public showAll: boolean = false;
  constructor() { }

  ngOnInit(): void {
  }
}

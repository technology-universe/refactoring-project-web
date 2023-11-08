import { Component, EventEmitter, OnInit,Input, Output } from '@angular/core';
import { LayerGroupModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'layer-status',
  templateUrl: './layer-status.component.html',
  styleUrls: ['./layer-status.component.scss']
})
export class LayerStatusComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @Output() onAction = new EventEmitter<any>();
  @Input() isShow: boolean = true;
  @Input() layerChild: any[];
  @Input() totalLayerChild : number;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  constructor() { }

  ngOnInit(): void {
  }

  changePage($event) {
    this.page = $event as number;
  }
  show(layer:any){
    let action = {
      layer: layer,
      action: 'show'
    }
    this.onAction.emit(action);
  }
  hide(layer:any){
    let action = {
      layer: layer,
      action: 'hide'
    }
    this.onAction.emit(action);
  }
  detail(layer:any){
    let action = {
      layer: layer,
      action: 'detail'
    }
    this.onAction.emit(action);
  }
  update(layer:any){
    let action = {
      layer: layer,
      action: 'update'
    }
    this.onAction.emit(action);
  }
  delete(layer:any){
    let action = {
      layer: layer,
      action: 'delete'
    }
    this.onAction.emit(action);
  }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
@Component({
  selector: 'app-extended',
  templateUrl: './extended.component.html',
  styleUrls: ['./extended.component.scss']
})
export class ExtendedComponent implements OnInit {

  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;
  selectionEnterprise: any = {id: ""};
  constructor() { }

  ngOnInit(): void {
  }

  onSelectedExtendedObjClass(data: ObjClassEvent){
    this.selectionExtendedLayer = data.objClass;
  }

}

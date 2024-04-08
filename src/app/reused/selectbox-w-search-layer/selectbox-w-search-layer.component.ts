import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  LayerGroupModel,
  LayerListModel,
} from '@app/shared/models/layerlist.model';
import { Dropdown } from 'primeng/dropdown';

@Component({
  selector: 'selectbox-w-search-layer',
  templateUrl: './selectbox-w-search-layer.component.html',
  styleUrls: ['./selectbox-w-search-layer.component.scss'],
})
export class SelectboxWSearchLayerComponent implements OnInit {
  @ViewChild('pDropDown') pDropDown: Dropdown;

  @Input() set groupLayers(value: LayerGroupModel[]) {
    if (!value?.length) return;

    this._groupLayers = value?.filter(
      (groupLayer) => groupLayer?.childrend?.length > 0
    );

    this._layers = [].concat(
      ...value?.map((groupLayer) => groupLayer.childrend)
    );
  }
  get groupLayers(): LayerGroupModel[] {
    return this._groupLayers;
  }
  @Output() onSelect = new EventEmitter<any>();

  private _groupLayers: LayerGroupModel[] = [];
  private _layers: LayerListModel[];

  constructor() {}

  ngOnInit(): void {}

  handleChangeValue($event) {
    const value = $event.value;
    if (!value) return;

    const selectedLayer = this._layers.find((layer) => layer.code === value);
    if (!selectedLayer) return;

    this.onSelect.emit({
      id: selectedLayer.id,
      data: selectedLayer,
    });
  }

  refresh() {
    const event = new Event('click');
    this.pDropDown.clear(event);
  }
}

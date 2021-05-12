import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms'
@Component({
  selector: 'update-layer',
  templateUrl: './update-layer.component.html',
  styleUrls: ['./update-layer.component.scss']
})
export class UpdateLayerComponent implements OnInit {
  @Input() coordinates;
  public wardDataForm;
  public active: string;
  constructor() { }

  ngOnInit(): void {
    this.wardDataForm = new FormGroup({
      label: new FormControl(''),
      lat: new FormControl(''),
      lon: new FormControl('')
    })
  }
  updateDataOfLayer() {
    console.log(this.wardDataForm.value)
  }
  changeTab($event) {
    this.active = $event.nextId;
    // this.location.replaceState("data-management/map" + this.active);
  }
}

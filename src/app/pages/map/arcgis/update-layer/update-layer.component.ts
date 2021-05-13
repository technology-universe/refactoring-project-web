import { Component, OnInit, Input, OnChanges, AfterContentInit, ViewChild, ElementRef } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms'
import { UpdateLayerMenu } from "../../shared/models/menu"
@Component({
  selector: 'update-layer',
  templateUrl: './update-layer.component.html',
  styleUrls: ['./update-layer.component.scss']
})
export class UpdateLayerComponent implements OnInit, OnChanges, AfterContentInit {
  @Input() flagChange;
  @Input() listData: UpdateLayerMenu;
  @Input() listMethods: {
    "draw": () => void,
    "clear": () => void
  };

  public wardDataForm;
  public active: string;
  constructor() {
    this.wardDataForm = new FormGroup({
      layer: new FormControl("", [Validators.required]),
      label: new FormControl('', [Validators.required]),
      lat: new FormControl('', [Validators.required]),
      lon: new FormControl("", [Validators.required])
    })
  }

  ngOnInit(): void {

  }
  ngOnChanges(): void {
    this.wardDataForm.patchValue({
      lat: this.listData["coordinates"]?.[0] | 0,
      lon: this.listData["coordinates"]?.[1] | 0
    })
  }
  ngAfterContentInit(): void { }
  updateDataOfLayer() {
    console.log(this.wardDataForm.valid)
  }
  cancelUpdate() {
    this.wardDataForm.reset()
    this.wardDataForm.patchValue({ layer: "" })
    this.listMethods["draw"]()
  }
  changeTab($event) {
    this.active = $event.nextId;
    if (this.active === "basic") {
      this.listMethods["draw"]()
    } else {
      this.listMethods["clear"]()
    }
  }

  get wardDataFormComtrol() {
    return this.wardDataForm.controls
  }
}

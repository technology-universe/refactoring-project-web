import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { MapService } from '@core/map/services/map.service';

@Component({
  selector: 'fill-coordinates-input',
  templateUrl: './fill-coordinates-input.component.html',
  styleUrls: ['./fill-coordinates-input.component.scss']
})
export class FillCoordinatesInputComponent implements OnInit {
  selectedSRID: string = "VN2000";
  placeholderLong: string = "592216.5515";
  placeholderLat: string = "1238779.5385";
  fillCoodinatesInputFormGroup: FormGroup;

  @Output() onSubmit = new EventEmitter<object>()

  constructor(private mapService: MapService) {}

  ngOnInit(): void {
    this.fillCoodinatesInputFormGroup = new FormGroup({
      longitude: new FormControl('', [Validators.required, Validator.CoordinateValidator]),
      latitude: new FormControl('', [Validators.required, Validator.CoordinateValidator]),
    })
  }

  get longitude() {
    return this.fillCoodinatesInputFormGroup.get('longitude');
  }
  get latitude() {
    return this.fillCoodinatesInputFormGroup.get('latitude');
  }

  clickLink(){
    const form = this.fillCoodinatesInputFormGroup.value;
    if (this.selectedSRID === "VN2000") {
      this.onSubmit.emit(form); 
    }
    if (this.selectedSRID === "WGS84") {
      let coordWGS84 = [parseFloat(form.longitude), parseFloat(form.latitude)];
      this.mapService.transformPointWGS84ToVN2000(coordWGS84, e => {
        let data = {
          longitude: e[0],
          latitude: e[1] 
        }
        this.onSubmit.emit(data);
      })
    }
    
  }

  onSelectSRID(srid: string){
    this.selectedSRID = srid;
    if (this.selectedSRID === "VN2000") {
      this.placeholderLong = "592216.5515";
      this.placeholderLat = "1238779.5385";
    }
    if (this.selectedSRID === "WGS84") {
      this.placeholderLong = "106.7606779";
      this.placeholderLat = "11.0378657";
    }
  }
}

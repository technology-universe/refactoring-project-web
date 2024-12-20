import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SRID } from '@app/core/map/constants/srid.const';
import { MapService } from '@app/core/map/services/map.service';
import { Validator } from '@core/lib/validator';
import { Coordinate } from 'ol/coordinate';

@Component({
  selector: 'fill-coordinates-input',
  templateUrl: './fill-coordinates-input.component.html',
  styleUrls: ['./fill-coordinates-input.component.scss']
})
export class FillCoordinatesInputComponent implements OnInit {
  srid = SRID;
  selectedSRID: string = SRID.VN2000.code;
  placeholderLong: string = "592216.5515";
  placeholderLat: string = "1238779.5385";
  fillCoodinateInputFormGroup: FormGroup;

  @Output() onSubmit = new EventEmitter<Coordinate>()

  constructor(private mapOLService: MapService) {}

  ngOnInit(): void {
    this.fillCoodinateInputFormGroup = new FormGroup({
      longitude: new FormControl('', [Validators.required, Validator.CoordinateValidator]),
      latitude: new FormControl('', [Validators.required, Validator.CoordinateValidator]),
    })
  }

  get longitude() {
    return this.fillCoodinateInputFormGroup.get('longitude');
  }
  get latitude() {
    return this.fillCoodinateInputFormGroup.get('latitude');
  }

  handleSubmit(){
    const form = this.fillCoodinateInputFormGroup.value;
    const coord: Coordinate = [parseFloat(form.longitude), parseFloat(form.latitude)];
    if (this.selectedSRID === SRID.VN2000.code) {
      this.onSubmit.emit(coord); 
    }
    if (this.selectedSRID === SRID.WGS84.code) {
      const coordVN2000 = this.mapOLService.transformCoordinate(coord, SRID.WGS84.project, SRID.VN2000.project);
      this.onSubmit.emit(coordVN2000);
    }
    
  }

  handleSelectSRID(srid: string){
    this.selectedSRID = srid;
    this.fillCoodinateInputFormGroup.reset();
    if (this.selectedSRID === SRID.VN2000.code) {
      this.placeholderLong = "592216.5515";
      this.placeholderLat = "1238779.5385";
    }
    if (this.selectedSRID === SRID.WGS84.code) {
      this.placeholderLong = "106.7606779";
      this.placeholderLat = "11.0378657";
    }
  }
}

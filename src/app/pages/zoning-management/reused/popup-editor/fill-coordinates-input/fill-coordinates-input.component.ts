import { Component, OnInit, Output, Input, EventEmitter, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ShapeModel } from '@shared/models/global.model';

@Component({
  selector: 'zoning-fill-coordinates-input',
  templateUrl: './fill-coordinates-input.component.html',
  styleUrls: ['./fill-coordinates-input.component.scss']
})
export class FillCoordinatesInputComponent implements OnInit, OnChanges {
  fillCoodinatesInputFormGroup: FormGroup;
  // _coordinates: [];

  @Input() inputShape: ShapeModel;
  @Output() onSubmit = new EventEmitter<object>()

  _data: ShapeModel;

  constructor() {}

  ngOnInit(): void {
    this.fillCoodinatesInputFormGroup = new FormGroup({
      longitude: new FormControl('', [Validators.required, Validator.CoordinateValidator]),
      latitude: new FormControl('', [Validators.required, Validator.CoordinateValidator]),
    })
  }
  ngOnChanges(change: SimpleChanges) {
    this._data = this.inputShape
  }

  get longitude() {
    return this.fillCoodinatesInputFormGroup.get('longitude');
  }
  get latitude() {
    return this.fillCoodinatesInputFormGroup.get('latitude');
  }

  clickLink(){
    const form = this.fillCoodinatesInputFormGroup.value;
    this.onSubmit.emit(form); 
  }

  // setCoordinates () {

  // }
}

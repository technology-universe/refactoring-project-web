import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AgriIndFacilityModel } from '../../../shared/models/extended-data.model';
import { SharedDataService } from '../../../shared/services/shared-data.service';

@Component({
  selector: 'app-place-agri-ind-facility-integrated',
  templateUrl: './place.component.html',
  styleUrls: ['./place.component.scss']
})
export class PlaceComponent implements OnInit {
  @Input() isEditCoord: boolean;
  @Input() cachedData: AgriIndFacilityModel;
  @Output() onClick = new EventEmitter();


  constructor(
    private sharedDataService: SharedDataService,
    public basicService: BasicService,
    public translate: TranslateService
    ) { }

  ngOnInit(): void {}

  back(data: AgriIndFacilityModel = null) {
    this.onClick.emit(data);
  }

  updateData(value: any) {
    this.sharedDataService.updateData(value);
  }
}

import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AgriIndFacilityModel } from '../../../shared/models/extended-data.model';
import { Router } from '@angular/router';
import { SharedDataService } from '../../../shared/services/shared-data.service';
import { LocalStorageKey } from '@app/core/constant/AnyConstant';

@Component({
  selector: 'app-place-agri-ind-facility',
  templateUrl: './place.component.html',
  styleUrls: ['./place.component.scss']
})
export class PlaceComponent implements OnInit {
  private _previousUrl: string;

  cachedData: AgriIndFacilityModel;

  constructor(
    private router: Router,
    private sharedDataService: SharedDataService,
    public basicService: BasicService,
    public translate: TranslateService
    ) { }

  ngOnInit(): void {
    const dataGeoPoint = localStorage.getItem(LocalStorageKey.DATA_GEO_POINT_KEY);
    this._previousUrl = localStorage.getItem(LocalStorageKey.PREVIOUS_URL_GEO_POINT_KEY);

    localStorage.removeItem(LocalStorageKey.DATA_GEO_POINT_KEY);
    localStorage.removeItem(LocalStorageKey.PREVIOUS_URL_GEO_POINT_KEY);

    if (!dataGeoPoint || !this._previousUrl) {
      this.router.navigateByUrl("/error");
    }
    
    this.cachedData = dataGeoPoint ? JSON.parse(dataGeoPoint) : {};
  }

  back(data: AgriIndFacilityModel = null) {
    this.updateData(data);
    this.basicService.backToPreviousPage(this._previousUrl);
  }

  updateData(value: any) {
    this.sharedDataService.updateData(value);
  }
}

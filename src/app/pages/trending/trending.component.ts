import { Component, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { Router } from '@angular/router';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { DatePipe } from '@angular/common';
import { YearModel } from '../indicators/shared/models/year.model';
import { YearService } from '../indicators/shared/services/year.service';
import { PlanService } from '../indicators/shared/services/plan.service';
import { RpaTrendingService } from './Shared/Services/rpa-trending.service';
import { PredictionModel } from './Shared/Model/Prediction.Model';

@Component({
  selector: 'app-trending',
  templateUrl: './trending.component.html',
  styleUrls: ['./trending.component.scss'],
})
export class TrendingComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  markets: PredictionModel[];
  petrolstations: PredictionModel[];
  supermarkets: PredictionModel[];
  marketrevenues: PredictionModel[];
  petrolstationrevenues: PredictionModel[];
  supermarketrevenues: PredictionModel[];
  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _pubSubService: PubSubService,
    private _routerService: Router,
    private _dashboardService: DashboardService,
    private _datePipe: DatePipe,
    private _rpaTrendingService: RpaTrendingService,
    private _yearService: YearService,
    private _planService: PlanService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData();
  }

  private _loadData() {
    this._rpaTrendingService.getList(null, null).subscribe((res: ApiReturnModel) => {
      if (res.code == 0) {
          const data = res.data as PredictionModel[];
          this.markets = data.filter((item) => item.objclassCode === 'Market');
          this.petrolstations = data.filter((item) => item.objclassCode === 'PetrolStation');
          this.supermarkets = data.filter((item) => item.objclassCode === 'Supermarket');
          this.marketrevenues = data.filter((item) => item.objclassCode === 'MarketRevenue');
          this.petrolstationrevenues = data.filter((item) => item.objclassCode === 'PetrolStationTotalCons');
          this.supermarketrevenues = data.filter((item) => item.objclassCode === 'SupermarketRevenue');
        } else {
          this._toastrService.error(res.message);
        }
    });
  }
}

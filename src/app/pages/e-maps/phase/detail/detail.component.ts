import { Component, OnInit } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ELayerListService } from '@app/core/services/layerlist/e-laylerlist.service';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'data-management/phase';

  //#endregion

  //#region Variable

  objClassCode: string = 'ITP_Phase';
  objFields: ObjFieldDynModel[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataId: string = '';
  showingData: any;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _eLayerListService: ELayerListService,
    private _mainService: MainService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    combineLatest([this._loadObjFields(), this._loadData()]).subscribe(
      (rs) => {
        this._basicService.convertViewDataToEditData(
          this.showingData,
          this.objFields
        );
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleBack($event) {
    this.back();
  }

  //#endregion

  //#region Data

  private _loadObjFields() {
    return this._mainService.getListObjFields(this.objClassCode).pipe(
      tap((rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this.objFields = this.objFields.filter(
            (objField) =>
              objField?.componentUI && objField?.[ObjectFieldShowType.View]
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      })
    );
  }

  private _loadData() {
    return this._eLayerListService.getById(this.dataId).pipe(
      tap((rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
        }
      })
    );
  }

  //#endregion

  //#region Method

  back() {
    const urls = [this.ROUTE_EXTEND_ROOT, this.objClassCode];
    this._basicService.backToPreviousPage(
      urls?.filter((item) => item !== undefined && item !== null)?.join('/')
    );
  }

  //#endregion
}

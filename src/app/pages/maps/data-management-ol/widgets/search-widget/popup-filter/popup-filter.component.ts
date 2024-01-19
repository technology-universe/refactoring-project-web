import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ReportService } from '@app/core/services/report/report.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ObjClassModel } from '@app/shared/models/main.model';
import { environment } from '@env/environment';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'popup-filter',
  templateUrl: './popup-filter.component.html',
  styleUrls: ['./popup-filter.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateX(-100%)' }),
        animate('.3s ease-out', style({ transform: 'translateX(0%)' })),
      ]),
      transition(':leave', [
        style({ transform: 'translateX(0%)' }),
        animate('.3s ease-out', style({ transform: 'translateX(-100%)' })),
      ]),
    ]),
  ],
  providers: [ReportService],
})
export class PopupFilterComponent implements OnInit {
  //#region Input, Output

  @Input() position: string;
  @Input() popupPosition: string = 'md';

  @Output() onSelect = new EventEmitter<any>();
  @Output() onFilter = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  selectedLayer: ObjClassModel;
  listCriterion: any;
  isHiddenPopup: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _reportService: ReportService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!PopupConfig.position.includes(this.position))
      this.position = 'top-right';
  }

  //#endregion

  //#region Data

  private _getListCriterion(code, subCode) {
    const urlExtend = `&level=1`;
    this._reportService.getListCriterion(code, subCode, urlExtend).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listCriterion = result.data;
          this.listCriterion.forEach((criterion) => {
            criterion.value = undefined;
          });
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleClose($event) {
    this.close();
  }

  handleClearAll($event) {
    this.listCriterion.forEach((criterion) => {
      criterion.value = undefined;
    });
    this.onFilter.emit({});
  }

  handleFilter($event) {
    const validListCriterion = this.createFilterCondition();
    this.onFilter.emit(validListCriterion);
  }

  handleSelect($event, comboboxItem) {
    if (!comboboxItem) return;

    const criterion = this.listCriterion.find(
      (criterion) => criterion.code === comboboxItem.code
    );
    criterion.value = $event ? $event.code : $event;

    const validListCriterion = this.createFilterCondition();
    this.onSelect.emit(validListCriterion);
  }

  //#endregion

  //#region Method

  open(postion: string, selectedLayer: ObjClassModel) {
    this.popupPosition = postion;
    this.isHiddenPopup = false;
    if (this.selectedLayer?.code !== selectedLayer?.code) {
      this.selectedLayer = selectedLayer;
      this._getListCriterion(selectedLayer.code, selectedLayer.subCode);
    }
  }

  close() {
    this.isHiddenPopup = true;
  }

  getApiUrlComponent(item) {
    if (item?.code?.toLowerCase() === 'district') {
      return item?.apiURL?.replace('{provinceCode}', environment.PROVINCE_CODE);
    }
    return item.apiURL;
  }

  createFilterCondition() {
    const validListCriterion = this.listCriterion
      .filter((criterion) => criterion.value)
      .map((criterion) => {
        const fieldName = criterion.code;
        const modelType = this.selectedLayer.type;
        const suffixFieldName =
          modelType === ModelType.Dynamic
            ? 'Code'
            : fieldName?.toLowerCase() === 'status'
            ? 'Codes'
            : 'Code';
        return {
          [fieldName + suffixFieldName]: criterion.value,
        };
      })
      .reduce((previous, current) => Object.assign(previous, current), {});

    return validListCriterion;
  }

  //#endregion
}

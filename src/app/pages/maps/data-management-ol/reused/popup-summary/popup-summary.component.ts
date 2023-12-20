import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AuthService } from '@core/services/auth/auth.service';
import { DecimalPipe } from '@angular/common';
import { ReportService } from '@app/core/services/report/report.service';
import { map } from 'rxjs/operators';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'popup-summary',
  templateUrl: './popup-summary.component.html',
  styleUrls: ['./popup-summary.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateY(0%)' })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-100%)' })),
      ]),
    ]),
  ],
  providers: [ReportService, DecimalPipe],
})
export class PopupSummaryComponent implements OnInit {
  //#region Input, Output

  @Input() position: string;

  @Output() onClose = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isHiddenPopup: boolean = true;

  //popup
  _title: string = '';
  _layerCode: string = '';
  _layerSubCode: string = '';

  _isMinimizePopup: boolean = false;

  _popupSize: string = 'lg';

  data: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _authService: AuthService,
    private _reportService: ReportService,
    private _decimalPipe: DecimalPipe
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!PopupConfig.position.includes(this.position))
      this.position = 'top-left';
  }

  //#endregion

  //#region Event

  handleToggleSection($event) {
    const element = $event as HTMLElement;
    element.toggleAttribute('expand');
  }

  handleTogglePopupMinimize() {
    this._isMinimizePopup = !this._isMinimizePopup;
  }

  handleTogglePopupSize(size: string) {
    this._popupSize = size;
  }

  handleHeaderClick() {
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }

  //#endregion

  //#region Data

  private _callApi(data) {
    return this._reportService.createReportCtrol(data).pipe(
      map(
        (rs) => {
          const result = rs as ApiReturnModel;
          const totalCriteriaCode = '_';
          const criteriaCode = data?.criteriaCode ?? totalCriteriaCode;
          const formatResponse = {
            criteriaCode: criteriaCode,
            values: [],
          };
          if (result.code == 0) {
            const data = result.data;
            const statistic = data?.statistic;
            const criteria = data?.structure?.criteria;
            const labels = criteria?.values;
            const values = statistic?.map((item) => {
              item.name = labels?.find(
                (label) => label?.code === item?.code
              )?.name;
              return item;
            });
            formatResponse.values =
              criteriaCode === totalCriteriaCode
                ? values?.[0]?.value
                : values?.map((value) => {
                    const item = {
                      title: value.name,
                      value: value.value,
                    };
                    return item;
                  });
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
          return formatResponse;
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      )
    );
  }

  //#endregion

  //#region Method

  open(title: string, data: object, code: string, subCode: string) {
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;

    this._title = '' + title;
    this._layerCode = code;
    this._layerSubCode = subCode;

    switch (this._layerCode) {
      case 'IndustrialCluster':
        this.data = [
          {
            title: 'Thống kê CCN',
            values: [
              {
                title: 'Số CCN đã được phê duyệt quy hoạch chi tiết',
                value: '10',
              },
              {
                title: 'Số CCN đã thành lập',
                value: '6',
              },
              {
                title: 'Tỷ lệ lấp đầy (07 CCN có DN hoạt động)',
                value: '55.98%',
              },
            ],
          },
          {
            title: 'Thống kê diện tích',
            values: [
              {
                title: 'Diện tích các CCN sau khi điều chỉnh (ha)',
                value: '333.05',
              },
              {
                title: 'Diện tích các CCN đã thành lập',
                value: '199.4',
              },
              {
                title: 'Diện tích đất đã cho thuê, đăng ký (ha)',
                value: '95.06',
              },
            ],
          },
          {
            title: 'Thống kê thu hút đầu tư',
            values: [
              {
                title: 'Thu hút đầu tư hạ tầng kỹ thuật CCN',
                value: '1/10',
              },
              {
                title: 'Thu hút các dự án thứ cấp hoạt động trong CCN',
                value: '37',
              },
              // {
              //   title: 'Số DN, đơn vị đăng ký hoạt động',
              //   value: '37',
              // },
              {
                title: 'Trong đó: DN (FDI)',
                value: '9',
              },
              {
                title: 'Số DN, đơn vị đang hoạt động',
                value: '31',
              },
              {
                title: 'Trong đó: DN (FDI)',
                value: '9',
              },
              {
                title: 'Đã đầu tư hệ thống xử lý nước thải tập trung',
                value: '1/10',
              },
            ],
          },
          {
            title: 'Thống kê doanh thu, người lao động',
            values: [
              {
                title: 'Doanh thu 6 tháng/năm 2023 (triệu Đồng)',
                value: '635259',
              },
              {
                title: 'Nộp thuế 6 tháng/năm 2023 (triệu Đồng)',
                value: '22657',
              },
              {
                title: 'Số lao động trong CCN 6 tháng/năm 2023 (người)',
                value: '2459',
              },
            ],
          },
        ];
        break;

      case 'Market':
        this.data = [];
        combineLatest([
          this._callApi({
            objClassCode: this._layerCode,
            criteriaCode: 'Kind',
          }),
          this._callApi({
            objClassCode: this._layerCode,
            criteriaCode: 'Type',
          }),
          this._callApi({
            objClassCode: this._layerCode,
            criteriaCode: 'ManagementRoles',
          }),
          this._callApi({
            objClassCode: this._layerCode,
            criteriaCode: 'StatusMarket',
          }),
        ]).subscribe((listResponse) => {
          const data = [
            {
              title: 'Thống kê Chợ',
              values: [
                {
                  title: 'Tổng số chợ',
                  value: '82',
                },
                {
                  title: 'Chợ trong quy hoạch',
                  value: '82',
                },
                {
                  title: 'Hạng chợ',
                  values: '{Kind}',
                },
                {
                  title: 'Tính chất kinh doanh',
                  values: '{Type}',
                },
              ],
            },
            {
              title: 'Thống kê Hình thức quản lý',
              values: '{ManagementRoles}',
            },
            {
              title: 'Thống kê tình trạng hoạt động',
              values: '{StatusMarket}',
            },
          ];
          let jsonDataString = JSON.stringify(data);
          for (const response of listResponse) {
            if (!response) continue;
            jsonDataString = jsonDataString.replace(
              `"{${response.criteriaCode}}"`,
              JSON.stringify(response.values)
            );
          }
          this.data = JSON.parse(jsonDataString);
        });
        break;

      case 'PetrolStation':
        this.data = [];
        combineLatest([
          this._callApi({
            objClassCode: this._layerCode,
            criteriaCode: 'Status',
          }),
          this._callApi({
            objClassCode: this._layerCode,
            criteriaCode: null,
          }),
        ]).subscribe((listResponse) => {
          const data = [
            {
              title: 'Thống kê Cửa hàng xăng',
              values: [
                {
                  title: 'Tổng số cửa hàng',
                  value: '{_}',
                },
              ],
            },
            {
              title: 'Thống kê Tình hình hoạt động',
              values: '{Status}',
            },
            {
              title: 'Thống kê sản lượng',
              values: [
                {
                  title: 'Sản lượng tiêu thụ xăng dầu bình quân hàng năm',
                  value: '400000',
                },
              ],
            },
          ];
          let jsonDataString = JSON.stringify(data);
          for (const response of listResponse) {
            if (!response) continue;
            jsonDataString = jsonDataString.replace(
              `"{${response.criteriaCode}}"`,
              JSON.stringify(response.values)
            );
          }
          this.data = JSON.parse(jsonDataString);
        });
        break;

      default:
        break;
    }
  }

  close() {
    this.isHiddenPopup = true;
    this.onClose.emit();
  }

  renderDisplayValue(value) {
    const number = Number(value);
    const result = isNaN(number)
      ? value
      : this._decimalPipe.transform(number, '1.0-10');
    return result;
  }

  isExpand(htmlElement: HTMLElement) {
    const result = htmlElement?.hasAttribute('expand');
    return result;
  }

  //#endregion
}

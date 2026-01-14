import { Inject, Injectable } from '@angular/core';
import { DatePipe, DecimalPipe, Location } from '@angular/common';
import {
  ChangeURLModel,
  DateTimeModel,
  ShapeModel,
} from '@shared/models/global.model';
import { Subscription } from 'rxjs';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { ProvinceCode } from '@app/shared/enums/province-code.enum';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { DrawType } from '@app/core/map/enums/drawType';
import { EnvironmentType } from '@app/shared/enums/poc-environment-type.enum';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { DomSanitizer } from '@angular/platform-browser';
import { ObjClassModel } from '@app/shared/models/main.model';

@Injectable({
  providedIn: 'root',
})
export class BasicService {
  history: string[] = [];
  historyEvt: Subscription;
  static listObjClass: ObjClassModel[];
  // listPermissionArea = [];

  readonly EnvironmentType = EnvironmentType;
  readonly ENVIRONMENT_TYPE = environment.ENVIRONMENT_TYPE;
  readonly TRANSLATE_VALUE;

  constructor(
    private location: Location,
    public activatedRoute: ActivatedRoute,
    private routerService: Router,
    private _datePipe: DatePipe,
    private _decimalPipe: DecimalPipe,
    private http: HttpClient,
    private _sanitizer: DomSanitizer
  ) {
    this.historyEvt = this.routerService.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.history.push(event.urlAfterRedirects);
      }
    });

    try {
      this.TRANSLATE_VALUE = JSON.parse(GlobalVariables.translateJsonText);
    } catch (error) {}
  }

  ngOnDestroy(): void {
    this.historyEvt.unsubscribe();
  }

  setParamsURL(queryParams: Object) {
    let newURL = this.routerService
      .createUrlTree(
        [], // Remain on current route
        {
          relativeTo: this.activatedRoute,
          queryParams: queryParams,
        }
      )
      .toString();

    this.location.replaceState(newURL);
  }

  replaceUrlParams(currentUrl: string, params: ChangeURLModel[]) {
    let newUrl = currentUrl + '?';
    for (let item of params) {
      newUrl += item.key + '=' + item.value + '&';
    }
    newUrl = newUrl.replace(/.$/, '');

    this.location.replaceState(newUrl);
  }

  replaceUrlParamsV2(currentUrl: string, params: ChangeURLModel[]) {
    const queryParams = Object.assign(
      {},
      ...params.map((param) => ({ [param.key]: param.value }))
    );
    this.setParamsURL(queryParams);
  }

  replaceUrlAfterSearch(currentUrl, page, sort, sortBy, searchKey) {
    let data = [
      {
        key: 'page',
        value: page,
      },
      {
        key: 'sort',
        value: sort,
      },
      {
        key: 'sortBy',
        value: sortBy,
      },
      {
        key: 'searchKey',
        value: searchKey,
      },
    ] as ChangeURLModel[];

    this.replaceUrlParams(currentUrl, data);
  }

  generateMonthsOfYear() {
    let data = [
      {
        id: 'january',
        value: '1',
      },
      {
        id: 'february',
        value: '2',
      },
      {
        id: 'match',
        value: '3',
      },
      {
        id: 'april',
        value: '4',
      },
      {
        id: 'may',
        value: '5',
      },
      {
        id: 'june',
        value: '6',
      },
      {
        id: 'july',
        value: '7',
      },
      {
        id: 'august',
        value: '8',
      },
      {
        id: 'september',
        value: '9',
      },
      {
        id: 'october',
        value: '10',
      },
      {
        id: 'november',
        value: '11',
      },
      {
        id: 'december',
        value: '12',
      },
    ] as DateTimeModel[];
    return data;
  }

  generateQuartersOfYear() {
    let data = [
      {
        id: '1stQuarter',
        value: '1',
      },
      {
        id: '2ndQuarter',
        value: '2',
      },
      {
        id: '3rdQuarter',
        value: '3',
      },
      {
        id: '4thQuater',
        value: '4',
      },
    ] as DateTimeModel[];
    return data;
  }

  backToPreviousPage(replaceUrl: string) {
    if (this.history.length > 0) {
      this.location.back();
    } else {
      this.routerService.navigate([replaceUrl], { queryParams: {} });
    }
  }

  getYearsList(hasItemAll: boolean) {
    let date = new Date();
    let yearsList = [];
    let currentYear = 2000;
    let numberYearLength = date.getFullYear() - 2000;
    for (let i = 0; i <= numberYearLength + 1; i++) {
      let year = currentYear + i;
      let data = {
        name: year + '',
        id: year + '',
      };
      yearsList.unshift(data);
    }
    if (hasItemAll) yearsList.unshift({ id: '', name: 'Tất cả các năm' });
    return yearsList;
  }

  isActiveForArea(provinceCode) {
    return environment.PROVINCE_CODE === provinceCode;
  }

  isActiveForVTU() {
    return this.isActiveForArea(ProvinceCode.VTU);
  }

  isActiveForGLI() {
    return this.isActiveForArea(ProvinceCode.GLI);
  }

  isActiveForLDG() {
    return this.isActiveForArea(ProvinceCode.LDG);
  }

  isActiveForDynamic() {
    return true;
  }
  private isVietnameseNumberFormat(value: any): boolean {
    if (typeof value !== 'string') return false;
    const vietnameseNumberPattern = /^\d{1,3}(\.\d{3})*(,\d{1,2})?$/;
    return vietnameseNumberPattern.test(value);
  }

  formatDisplayValue(dataType, data, detailPage: boolean = false) {
    const lowerCaseDataType = dataType?.toLowerCase();
    switch (lowerCaseDataType) {
      case 'int':
      case 'long':
      case 'float':
      case 'double':
      case 'decimal':
        if (this.isVietnameseNumberFormat(data)) {
          return data;
        }
        const formattedValue = this._decimalPipe.transform(data, '1.0-10');

        return formattedValue;
      case 'date':
        return this._datePipe.transform(data, 'dd/MM/yyyy');

      case 'time':
        return this._datePipe.transform(data, 'HH:mm:ss');

      case 'datetime':
        return this._datePipe.transform(data, 'dd/MM/yyyy HH:mm:ss');

      case 'shape<double[]>':
      case 'shape<double[][]>':
      case 'shape<double[][][]>':
      case 'string':
        return data?.coordinates ?? data;

      case 'geopoint':
      case 'geopolygon':
        return this.getDynamicArrayGeoValue(data);

      case 'stringcolor':
        return this._sanitizer.bypassSecurityTrustHtml(
          `<div class='p-2 pl-4 pr-4' style='background-color: ${data}; border-radius: 5px'>
            <span class='pl-1 pr-1' style='background-color: white'>${data}</span>
          </div>`
        );

      default:
        if (lowerCaseDataType?.startsWith('list<')) {
          if (!data?.length) return '';
          const limitItem = detailPage ? data.length : 3;
          const listItem = data
            .slice(0, limitItem)
            .map((item) => item.name)
            .join('; ');
          const overItem = data.length > limitItem ? '; ...' : '';
          return listItem + overItem;
        }

        if (lowerCaseDataType?.startsWith('array(')) {
          if (!data?.length) return '';
          const limitItem = detailPage ? data.length : 3;
          const listItem = data.slice(0, limitItem).join('; ');
          const overItem = data.length > limitItem ? '; ...' : '';
          return listItem + overItem;
        }

        return data?.name ?? data?.title ?? '';
    }
  }

  downloadFileByUrl(url) {
    return this.http.get(url, { responseType: 'blob' });
  }

  detectBrowser() {
    var ua = window.navigator.userAgent,
      tem,
      M =
        ua.match(
          /(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i
        ) || [];
    if (/trident/i.test(M[1])) {
      tem = /\brv[ :]+(\d+)/g.exec(ua) || [];
      return 'IE ' + (tem[1] || '');
    }
    if (M[1] === 'Chrome') {
      tem = ua.match(/\b(OPR|Edge)\/(\d+)/);
      if (tem != null) return tem.slice(1).join(' ').replace('OPR', 'Opera');
    }
    M = M[2] ? [M[1], M[2]] : [navigator.appName, navigator.appVersion, '-?'];
    if ((tem = ua.match(/version\/(\d+)/i)) != null) M.splice(1, 1, tem[1]);
    return M.join(' ');
  }

  getDynamicArrayGeoValue(value) {
    if (!value) return;

    const geoValue = value?.includes('POINT(')
      ? value
          ?.replaceAll('POINT(', '')
          ?.replaceAll(')', '')
          ?.split(' ')
          .map(Number)
      : value?.includes('POLYGON((')
      ? value
          ?.replaceAll('POLYGON((', '')
          ?.replaceAll('))', '')
          ?.replaceAll(', ', ',')
          ?.split(',')
          ?.map((coordinate) => coordinate?.split(' ')?.map(Number))
      : value?.includes('LINESTRING(')
      ? value
          ?.replaceAll('LINESTRING(', '')
          ?.replaceAll(')', '')
          ?.replaceAll(', ', ',')
          ?.split(',')
          ?.map((coordinate) => coordinate?.split(' ')?.map(Number))
      : [];

    return geoValue;
  }

  getDynamicStringGeoValue(value, geoType) {
    let result;
    if (
      geoType === 'GeoPoint' ||
      geoType === 'Shape<double[]>' ||
      geoType === DrawType.Point
    ) {
      const coordinate = value;
      if (coordinate?.length !== 2) return;
      const coordinateStr = coordinate?.join(' ');
      result = `POINT(${coordinateStr})`;
    } else if (
      geoType === 'GeoPolygon' ||
      geoType === 'Shape<double[][][]>' ||
      geoType === DrawType.Polygon
    ) {
      const listCoordinate = value;
      if (!listCoordinate?.length) return;
      const listFormattedCoordinate = listCoordinate?.[0]?.map((coordinate) =>
        coordinate?.join(' ')
      );
      const listFormattedCoordinateStr = listFormattedCoordinate?.join(', ');
      result = `POLYGON((${listFormattedCoordinateStr}))`;
    } else if (
      geoType === 'GeoPolyline' ||
      geoType === 'Shape<double[][]>' ||
      geoType === DrawType.LineString
    ) {
      const listCoordinate = value;
      if (!listCoordinate?.length) return;
      const listFormattedCoordinate = listCoordinate?.map((coordinate) =>
        coordinate?.join(' ')
      );
      const listFormattedCoordinateStr = listFormattedCoordinate?.join(', ');
      result = `LINESTRING(${listFormattedCoordinateStr})`;
    }
    return result;
  }

  convertViewDataToEditData(data, listField) {
    listField.forEach((field) => {
      const extra = field.extra;
      if (!extra) return;

      const extraObj = JSON.parse(extra);
      const fieldCode = field.code;
      if (field.componentUI === 'Combobox(SingleChoice)') {
        const value = {
          code: data?.[extraObj?.code],
          name: data?.[extraObj?.name],
        };
        data[fieldCode] = value;
        return;
      }

      if (field.componentUI === 'Combobox(MultiChoice)') {
        const codes = data?.[extraObj?.code];
        const names = data?.[extraObj?.name];
        const values = [];
        for (let index = 0; index < codes.length; index++) {
          const code = codes[index];
          const name = names[index];
          const value = {
            code: code,
            name: name,
          };
          values.push(value);
        }
        data[fieldCode] = values;
        return;
      }
    });
  }

  isPOCEnvironment() {
    const result = this.ENVIRONMENT_TYPE === EnvironmentType.POC;
    return result;
  }
  
  getObjClassNameByCode(code: string): string {
    const objClass = BasicService.listObjClass?.find(
      (objClass) => objClass.code === code
    );
    return objClass ? objClass.name : '';
  }
}

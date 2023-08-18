import { Inject, Injectable } from '@angular/core';
import { DatePipe, DecimalPipe, Location } from '@angular/common';
import { ChangeURLModel, DateTimeModel } from '@shared/models/global.model';
import { Subscription } from 'rxjs';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { ProvinceCode } from '@app/shared/enums/province-code';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class BasicService {
  history: string[] = [];
  historyEvt: Subscription;

  constructor(
    private location: Location,
    public activatedRoute: ActivatedRoute,
    private routerService: Router,
    private _datePipe: DatePipe,
    private _decimalPipe: DecimalPipe,
    private http: HttpClient
  ) {
    this.historyEvt = this.routerService.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.history.push(event.urlAfterRedirects);
      }
    });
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

  isActiveForVTU() {
    return environment.PROVINCE_CODE === ProvinceCode.VTU;
  }

  renderDisplayValue(dataType, data) {
    switch (dataType) {
      case 'int':
      case 'long':
      case 'float':
      case 'double':
        return this._decimalPipe.transform(data, '1.0-10');

      case 'Date':
        return this._datePipe.transform(data, 'dd/MM/yyyy');

      case 'Time':
        return this._datePipe.transform(data, 'HH:mm:ss');

      case 'DateTime':
        return this._datePipe.transform(data, 'dd/MM/yyyy HH:mm:ss');

      case 'Shape<double[]>':
      case 'Shape<double[][]>':
      case 'Shape<double[][][]>':
      case 'string':
        return data;

      default:
        if (dataType.startsWith('List<')) {
          return '...';
        }
        return data?.name ?? '';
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
}

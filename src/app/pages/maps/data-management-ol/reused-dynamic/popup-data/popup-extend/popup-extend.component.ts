import { Component, OnInit, Input } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'popup-extend-dynamic',
  templateUrl: './popup-extend.component.html',
  styleUrls: ['./popup-extend.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateX(100%)' }),
        animate('.3s ease-out', style({ transform: 'translateX(0%)' })),
      ]),
      transition(':leave', [
        style({ transform: 'translateX(0%)' }),
        animate('.3s ease-out', style({ transform: 'translateX(100%)' })),
      ]),
    ]),
  ],
})
export class PopupExtendDynamicComponent implements OnInit {
  /*************************************
   **Component hiển thị giao diện*******
   **popup mở rộng cho các lớp dữ liệu**
   *************************************/
  @Input() position: string;

  title: string = '';
  showingData: any = [];
  page: number = 1;
  pageSize: number = 10;
  isHiddenPopup: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShowingTime: boolean = false;

  _popupPosition: string = 'md';

  constructor(
    private mapService: MapOLService,
    private _dynamicService: DynamicService
  ) {}

  ngOnInit(): void {
    if (!PopupConfig.position.includes(this.position))
      this.position = 'top-left';
  }

  open(title: string, postion: string, data: any) {
    this.page = 1;
    this._popupPosition = postion;
    this.title = title;
    this.showingData = data;
    this.isShowingTime = false;
    this.isHiddenPopup = false;
  }

  openByUrl(title: string, tableCode: string, layerCode: string) {
    this.page = 1;
    this.title = title;
    // this.mapService.getLinkTableByCode(tableCode, layerCode, "")
    this._dynamicService
      .getListObject(
        'createdOn',
        'asc',
        tableCode,
        layerCode,
        FuncModuleCode.FMITDL,
        ''
      )
      .subscribe((rs) => {
        let result = rs as ApiReturnModel;
        this.showingData = result.data;
        if (this.showingData[0]) {
          if (this.showingData[0].incidentDate) this.isShowingTime = true;
          else this.isShowingTime = false;
        } else {
          this.isShowingTime = false;
        }
      });
    // this.showingData = data;
    this.isHiddenPopup = false;
  }

  close() {
    this.isHiddenPopup = true;
  }

  formatDate(data: any) {
    let date;
    if (data.incidentDate) {
      date = data.incidentDate;
      const [year, month, day] = date.split('-');
      return `${day}-${month}-${year}`;
    } else {
      return '';
    }
  }

  checkShowingTime() {
    if (this.showingData[0].incidentDate) return true;
    else return false;
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }
}

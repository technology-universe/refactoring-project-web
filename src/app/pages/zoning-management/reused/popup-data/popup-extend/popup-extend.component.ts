import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { PopupConfig } from '../poup-data.config';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'zoning-popup-extend',
  templateUrl: './popup-extend.component.html',
  styleUrls: ['./popup-extend.component.scss']
})
export class PopupExtendComponent implements OnInit {
  /*************************************
   **Component hiển thị giao diện*******
   **popup mở rộng cho các lớp dữ liệu**
   *************************************/
  @Input() position: string;
  @Output() onAction = new EventEmitter<object>();
  title: string = "";
  showingData: any = [];
  page: number = 1;
  pageSize: number = 5;
  isHiddenPopup: boolean = true;
  isCreate: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {suppressScrollY: true, suppressScrollX: true};
  apiUrl: string;
  keyCode: string;

  constructor(private pubSubService: PubSubService, private fieldsService: FieldsService, private toast: ToastrService, private authService: AuthService) {
    this.pubSubService.onClosedPopupDataSubject.subscribe(data => {
      this.close();
    });
  }

  ngOnInit(): void {
    if (!PopupConfig.position.includes(this.position)) this.position = 'top-left';
  }

  //#region event emitter
  open(title: string, data: any, apiURL?: any, item?: any) {
    this.page = 1;
    this.title = title;
    this.isHiddenPopup = false;
    if (apiURL) {
      this.apiUrl = apiURL;
      this.keyCode = item.key;
      this.loadData();
      this.isCreate = true;
    } else {
      this.showingData = data;
    }
    // console.log(item)
  }

  close() {
    this.isHiddenPopup = true;
  }
  //#endregion event emitter

  //#region get data parent
  loadData() {
    try {
      this.fieldsService.getSelectboxForPopupEditor(this.apiUrl).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          // console.log({ showingData: this.showingData });
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getData($event) {
    // console.log($event);
    this.onAction.emit({
      type: "get",
      key: this.keyCode,
      data: $event
    });
  }

  addData() {
    console.log('add data');
  }

  editData($event) {
    console.log({ editData: $event });
  }

  deleteData($event) {
    console.log({ deleteData: $event });
  }

  //#region get data parent


}

import { Component, OnInit } from '@angular/core';
import { ScheduleService } from '../../shared/services/schedule.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { WorkScheduleModel, ShowingScheduleModel } from '../../shared/models/schedule.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-work',
  templateUrl: './work.component.html',
  styleUrls: ['./work.component.scss']
})
export class WorkComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  listWorkSchedule: WorkScheduleModel[] = [];

  isShowLoading: boolean = false;
  isUpdating: boolean = false;

  dates: any = ["global-monday", "global-tuesday", "global-wednesday", "global-thursday", "global-friday", "global-saturday", "global-sunday"];
  allData: any = []
  
  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, public scheduleService: ScheduleService) { 
  }

  ngOnInit(): void {
    this.getListWorkSchedule();
  }

  getListWorkSchedule(){
    try {
      this.isShowLoading = true;
      this.scheduleService.getListWorkSchedule("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listWorkSchedule = result.data as WorkScheduleModel[];
          this.formatToViewData();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }

  updatingEvent() {
    this.isUpdating = true;
  }

  discardAllChanges(){
    this.isUpdating = false;
    this.getListWorkSchedule();
  }

  saveChanges() {
    if (this.checkValidData()) {
      this.listWorkSchedule = this.revertDataToSaveChanges();
      try {
        this.isShowLoading = true;
        this.scheduleService.saveConfigWorkSchedule(this.listWorkSchedule).subscribe(rs => {
          this.isUpdating = false;
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("schedule-work_save_success"));
            this.getListWorkSchedule();
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.isShowLoading = false;
          if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
        })
      } catch (error) {
        this.isShowLoading = false;
        this.toast.error(error.statusText);
      }
    } else {
      this.toast.error(this.translate.instant("schedule-work_save_invalid"));
    }
  }

  formatToViewData(){
    let dataT2 = {
      dayOfWeek: 2,
      shiftM: new ShowingScheduleModel,
      shiftA: new ShowingScheduleModel,
      shiftE: new ShowingScheduleModel
    };
    let dataT3 = {
      dayOfWeek: 3,
      shiftM: new ShowingScheduleModel,
      shiftA: new ShowingScheduleModel,
      shiftE: new ShowingScheduleModel
    };
    let dataT4 = {
      dayOfWeek: 4,
      shiftM: new ShowingScheduleModel,
      shiftA: new ShowingScheduleModel,
      shiftE: new ShowingScheduleModel
    };
    let dataT5 = {
      dayOfWeek: 5,
      shiftM: new ShowingScheduleModel,
      shiftA: new ShowingScheduleModel,
      shiftE: new ShowingScheduleModel
    };
    let dataT6 = {
      dayOfWeek: 6,
      shiftM: new ShowingScheduleModel,
      shiftA: new ShowingScheduleModel,
      shiftE: new ShowingScheduleModel
    };
    let dataT7 = {
      dayOfWeek: 7,
      shiftM: new ShowingScheduleModel,
      shiftA: new ShowingScheduleModel,
      shiftE: new ShowingScheduleModel
    };;
    let dataCN = {
      dayOfWeek: 1,
      shiftM: new ShowingScheduleModel,
      shiftA: new ShowingScheduleModel,
      shiftE: new ShowingScheduleModel
    };

    for (let item of this.listWorkSchedule) {
      switch (item.dayOfWeek) {
        case 1:
          if (item.shift == "M") dataCN.shiftM = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "A") dataCN.shiftA = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "E") dataCN.shiftE = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          break;
        case 2:
          if (item.shift == "M") dataT2.shiftM = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "A") dataT2.shiftA = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "E") dataT2.shiftE = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          break;
        case 3:
          if (item.shift == "M") dataT3.shiftM = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "A") dataT3.shiftA = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "E") dataT3.shiftE = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          break;
        case 4:
          if (item.shift == "M") dataT4.shiftM = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "A") dataT4.shiftA = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "E") dataT4.shiftE = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          break;
        case 5:
          if (item.shift == "M") dataT5.shiftM = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "A") dataT5.shiftA = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "E") dataT5.shiftE = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          break;
        case 6:
          if (item.shift == "M") dataT6.shiftM = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "A") dataT6.shiftA = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "E") dataT6.shiftE = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          break;
        case 7:
          if (item.shift == "M") dataT7.shiftM = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "A") dataT7.shiftA = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          if (item.shift == "E") dataT7.shiftE = {
            shift: item.shift,
            startTime: item.startTime,
            endTime: item.endTime,
            active: item.active,
            id: item.id
          }
          break;
        default:
          break;
      }
    }
    this.allData = [dataT2, dataT3, dataT4, dataT5, dataT6, dataT7, dataCN];
    this.isShowLoading = false;
  }

  revertDataToSaveChanges(){
    let returnData = [] as WorkScheduleModel[];
    for (let data of this.allData){
      returnData.push({
        active: typeof data.shiftM.active === "number" ? data.shiftM.active : this.returnValueFromBoolean(data.shiftM.active),
        dayOfWeek: data.dayOfWeek,
        endTime: data.shiftM.endTime,
        id: data.shiftM.id,
        shift: "M",
        startTime: data.shiftM.startTime
      })
      returnData.push({
        active: typeof data.shiftA.active === "number" ? data.shiftA.active : this.returnValueFromBoolean(data.shiftA.active),
        dayOfWeek: data.dayOfWeek,
        endTime: data.shiftA.endTime,
        id: data.shiftA.id,
        shift: "A",
        startTime: data.shiftA.startTime
      })
      returnData.push({
        active: typeof data.shiftE.active === "number" ? data.shiftE.active : this.returnValueFromBoolean(data.shiftE.active),
        dayOfWeek: data.dayOfWeek,
        endTime: data.shiftE.endTime,
        id: data.shiftE.id,
        shift: "E",
        startTime: data.shiftE.startTime
      })
    }
    return returnData;
  }

  returnValueFromBoolean(bool: boolean) :number {
    if (bool) return 1;
    else return 0;
  }

  checkValidData() :boolean {
    let isValid = true;
    for (let data of this.allData) {
      if (data.shiftM.startTime >= data.shiftM.endTime) {
        isValid = false;
        break;
      }
      if (data.shiftM.endTime > data.shiftA.startTime) {
        isValid = false;
        break;
      }
      if (data.shiftA.startTime >= data.shiftA.endTime) {
        isValid = false;
        break;
      }
      if (data.shiftA.endTime > data.shiftE.startTime) {
        isValid = false;
        break;
      }
      if (data.shiftE.startTime >= data.shiftE.endTime) {
        isValid = false;
        break;
      }
    }
    return isValid
  }
}

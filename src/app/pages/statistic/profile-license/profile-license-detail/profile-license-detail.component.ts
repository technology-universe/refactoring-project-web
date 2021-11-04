import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { dataPBDoc } from '../../shared/sharemodles/models';

@Component({
  selector: 'profile-license-detail',
  templateUrl: './profile-license-detail.component.html',
  styleUrls: ['./profile-license-detail.component.scss']
})
export class ProfileLicenseDetailComponent implements OnInit {
  activeTab: string;
  statistic = [];
  statisticTitle = [];
  department = [];
  criteria = [];
  time = [];
  objectData = [];
  dataTableGenerate = [];
  listData=[];
  dataCount: any;
  dataChart: any;
  dataRecord: any;
  title: string;
  type:string;
  @Input()
  get data(): dataPBDoc { return this._data; }
  set data(data: dataPBDoc) {
    if (data != null) {
      this.criteria = data.structure.criteria.values;
      this.time = data.structure.times;
      this.statistic = data.statistic;
      this.department = data.structure.departments;
      this.type=data.type;
      this.title = 'Thống kê số lượng ' + data.structure.criteria.name.toLowerCase()+ ' của '+ data.type;
      this.loadAll(data,data.url);

    }
    if(data == null){
      this.dataCount=null;
      this.dataChart =null;
      this.dataRecord =null;

    }
  }
  private _data: dataPBDoc = null;

  dataTableGenerateAll: any;

  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
    private authService: AuthService,
    // private layerListService: LayerListService
  ) { }

  ngOnInit(): void {

  }
  async loadAll(data,url){
    this.objectDataCovert();
    let a = await this.generateTitle();
    let b = await this.generate(data);
    this.getRecord(data.type,url);
    this.dataCount = {
      table: this.dataTableGenerateAll,
      objectKey: this.objectData,
      title: this.title
    }
    this.dataChart = {
      table: this.dataTableGenerateAll,
      objectKey: this.objectData,
      statisticTitle: this.statisticTitle,
      title: this.title
    }
  }
  getRecord(type,url) {
    if(type == 'hồ sơ'){
      try {
        this.statistictService.createStatisticPBDocRecord("code", "asc", "", url).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listData = result.data;
            this.dataRecord={
              data: this.listData,
              title:this.title,
              type: this.type
            }
            return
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
    if(type == 'giấy phép'){
      try {
        this.statistictService.createStatisticPBCertRecord("code", "asc", "", url).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listData = result.data;
            this.dataRecord={
              data: this.listData,
              title:this.title,
              type: this.type
            }
            return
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
  }
  objectDataCovert() {
    this.objectData = [];
    if (this.time != null) {
      this.objectData.push("");
      for (let i = 0; i < this.criteria.length; i++) {
        this.objectData.push(this.criteria[i].name);
      }
    }
    else {
      for (let i = 0; i < this.criteria.length; i++) {
        this.objectData.push(this.criteria[i].name);
      }
    }

  }
  changeTab($event) {
    this.activeTab = $event.nextId;
    // let url =this.router.url;
    //this.location.replaceState('statistic/create/' + this.active);
  }
  generate(data) {
    var stringCode;
    this.dataTableGenerate = [];
    this.dataTableGenerateAll = [];
    this.statisticTitle = [];
    if (this.time != null) {
      for (let i = 0; i < this.time.length; i++) {
        this.dataTableGenerate.push(this.time[i].name);
        this.statisticTitle.push(this.time[i].name);
        stringCode = this.time[i].code;
        this.checkDepartment(stringCode);
      }
    }
    else {
      this.checkDepartment("");
    }


  }
  checkValue(stringCode) {
    for (let i = 0; i < this.statistic.length; i++) {
      if (this.statistic[i].code == stringCode) {
        return this.statistic[i].value
      }
    }
  }
  checkDepartment(code) {
    if (this.department != null) {
      // stringCode = stringCode + '_' + this.department[0].code;
      for (let u = 0; u < this.criteria.length; u++) {
        let stringCode = code + '_' + this.department[0].code + '_' + this.criteria[u].code;
        stringCode = stringCode.replace(/^\_+/g, '')
        var value = this.checkValue(stringCode);
        this.dataTableGenerate.push(value);
      }
      this.dataTableGenerateAll.push(this.dataTableGenerate);
      this.dataTableGenerate = [];
    }
    else {
      for (let u = 0; u < this.criteria.length; u++) {
        let stringCode = code + '_' + this.criteria[u].code;
        stringCode = stringCode.replace(/^\_+/g, '')
        var value = this.checkValue(stringCode);
        this.dataTableGenerate.push(value);
      }
      this.dataTableGenerateAll.push(this.dataTableGenerate);
      this.dataTableGenerate = [];
    }
  }
  generateTitle() {
    if (this.department != null) {
      this.title = this.title + ' thuộc ' + this.department[0].name.toLowerCase();
      this.checkTitleTime();
    }
    else { this.checkTitleTime(); }
  }
  checkTitleTime() {

    if (this.time != null) {
      let time = this.time[0].name;
      if (this.time.length == 1) {
        this.title = this.title + ' ' + this.time[0].name.toLowerCase();

      }
      else {
        if (time != null && time.includes('Năm')) {
          this.title = this.title + ' tất cả các năm.';
        }
        if (time != null && time.includes('Tháng')) {
          let index = time.indexOf("/");
          let length = time.length;
          let year = time.slice(index + 1, length)
          this.title = this.title + ' tất cả các tháng năm ' + year;
        }
        if (time != null && time.includes('Quý')) {
          let index = time.indexOf("/");
          let length = time.length;
          let year = time.slice(index + 1, length)
          this.title = this.title + ' tất cả các quý năm ' + year;
        }
      }
    }

  }

}
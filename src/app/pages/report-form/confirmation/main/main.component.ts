import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ChildTableModel, LayerListModel } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ReportConfirmService } from '../../shared/services/report-confirm.service';
import { Basic } from '@app/core/lib/basic';
@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  //pagination
  totalReport: number = 0;
  page: number = 1;
  pageSize: number = 10;

  //
  selectedLayer:LayerListModel;
  listLayers: LayerListModel[] = [];
  //
  isShowLoading:boolean=false;
  searchKey:string ='';
  //
  objField:any[] = [];
  extraData:any = [];
  extraFilter:any = [];
  //
  constructor(public reportConfirmService: ReportConfirmService , public authService: AuthService, public routerService: Router ,  public activatedRoute: ActivatedRoute, public layerListService:LayerListService,
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      
    }

  ngOnInit(): void {
    this.getListLayer();
  }


  async search($event){
    if(this.selectedLayer){
      this.isShowLoading = true;
      this.searchKey = decodeURIComponent($event.search_string).toLowerCase();
      this.extraFilter = this.searchKey ? await this.searchReport() : this.extraData;
      this.page = 1;
      this.isShowLoading = false;
    }
    
  }
  async searchReport(){
    return this.extraData.filter(item=>{
      return this.removeAccents(item.name).toLowerCase().includes(this.removeAccents(this.searchKey))
    });
  }
  removeAccents(str:string) {
    var AccentsMap = [
      "aàảãáạăằẳẵắặâầẩẫấậ",
      "AÀẢÃÁẠĂẰẲẴẮẶÂẦẨẪẤẬ",
      "dđ", "DĐ",
      "eèẻẽéẹêềểễếệ",
      "EÈẺẼÉẸÊỀỂỄẾỆ",
      "iìỉĩíị",
      "IÌỈĨÍỊ",
      "oòỏõóọôồổỗốộơờởỡớợ",
      "OÒỎÕÓỌÔỒỔỖỐỘƠỜỞỠỚỢ",
      "uùủũúụưừửữứự",
      "UÙỦŨÚỤƯỪỬỮỨỰ",
      "yỳỷỹýỵ",
      "YỲỶỸÝỴ"    
    ];
    for (var i=0; i<AccentsMap.length; i++) {
      var re = new RegExp('[' + AccentsMap[i].substr(1) + ']', 'g');
      var char = AccentsMap[i][0];
      str = str.replace(re, char);
    }
    return str;
  }

  getListLayer(){
    // FMITDE,
    this.layerListService.getListByFuncCode("FMITDA", "asc", "name",'').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  async getReport(){
    if (Basic.checkValidJSONString(this.selectedLayer.extra)) {
      this.extraData = [];
      let extraData = JSON.parse(this.selectedLayer.extra)
      if (extraData.childs) {
        for (let item of extraData.childs) {
          this.extraData.push(this.processAndRenderColorAndIcon(item))
        }
      }
    }  
    await this.getTotalReportByCode()
  }

  async getTotalReportByCode(){
    this.isShowLoading = true;
    await this.extraData.forEach(e => {
      this.layerListService.getLayerFields(e.code,e.subCode).subscribe(rs=>{
        let result = rs as ApiReturnModel;
        if(result.code == 0){
          this.objField = result.data;
          if(this.objField.some(o=>o.code.toLowerCase() == 'censorshipstatus')){
            this.reportConfirmService.getReportConfirmByCensorStatusCode(e.code,e.subCode,'',1,0).subscribe(rs=>{
              let result = rs as ApiReturnModel;
              if(result.code == 0){
                e['amount'] = result.data.totalElements;
                if(e.code == this.extraData[this.extraData.length -1].code){
                  this.isShowLoading = false;
                }
              }else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
              }
            }, error => {
              this.toast.error(error.message);
            })
          }else{
            this.reportConfirmService.getReportConfirmByStatusCode(e.code,e.subCode,'',1,0).subscribe(rs=>{
              let result = rs as ApiReturnModel;
              if(result.code == 0){
                e['amount'] = result.data.totalElements;
                if(e.code == this.extraData[this.extraData.length -1].code){
                  this.isShowLoading = false;
                }
              }else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
              }
            }, error => {
              this.toast.error(error.message);
            })
          }

        }else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    });

  }

  processAndRenderColorAndIcon(child: ChildTableModel) {
    let icon = "mdi mdi-file-table-box";
    let color = "success";

    if (child.name.toLowerCase().includes("sự cố")) {
      icon = "mdi mdi-alert-outline";
      color = "warning";
    }

    if (child.name.toLowerCase().includes("sản lượng")) {
      icon = "mdi mdi-weight-kilogram";
      color = "primary";
    }

    if (child.name.toLowerCase().includes("thiết bị") && child.name.toLowerCase().includes("sự cố")) {
      icon = "mdi mdi-fire-extinguisher";
      color = "danger";
    }

    if (child.name.toLowerCase().includes("chi tiết")) {
      icon = "mdi mdi-order-alphabetical-ascending";
      color = "info";
    }

    if (child.name.toLowerCase().includes("doanh thu")) {
      icon = "mdi mdi-currency-usd";
      color = "warning";
    }
    if (child.name.toLowerCase().includes("doanh nghiệp thuộc cụm")) {
      icon = "mdi mdi-office-building";
      color = "danger";
    }

    if (child.name.toLowerCase().includes("biến động")) {
      icon = "mdi mdi-chart-areaspline";
      color = "success";
    }

    if (child.name.toLowerCase().includes("biến động doanh nghiệp")) {
      icon = "mdi mdi-chart-box";
      color = "warning";
    }

    if (child.name.toLowerCase().includes("quản lý theo năm")) {
      icon = "mdi mdi-av-timer";
      color = "warning";
    }

    if (child.name.toLowerCase().includes("kho chứa")) {
      icon = "mdi mdi-diving-scuba-tank-multiple";
      color = "info";
    }
    // Huấn luyện kỹ thuật an toàn VLNCN
    if (child.name.toLowerCase().includes("an toàn")) {
      icon = "mdi mdi-security";
      color = "success";
    }

    child["iconCode"] = icon;
    child["btnColor"] = color;

    return child;
  }

  async onSelectLayer($event){
    this.selectedLayer = $event.data;
    this.isShowLoading = true;
    this.searchKey = '';
    await this.getReport();
    this.extraFilter = this.extraData;
    this.totalReport = this.extraData.length;
    this.page = 1;
  }

  checkObjField(extraCode:string, extraSubCode:string):boolean{
    this.layerListService.getLayerFields(extraCode,extraSubCode).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.objField = result.data;
        this.objField.forEach(element => {
          if(element.code.toLowerCase() == 'censorshipstatus'){
            return true;
          }
        });
        return false;
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        return false;
      }
    }, error => {
      this.toast.error(error.message);
      return false;
    })
    return false;
  }

  // CRUD
  openDetail(item){
    this.routerService.navigate(['report-form/confirmation', item.code], {queryParams: {subcode:item.subCode}});
  }
}

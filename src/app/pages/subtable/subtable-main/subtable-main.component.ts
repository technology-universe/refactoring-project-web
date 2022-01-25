import { Component, OnInit } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { EnterpriseModel, LayerFieldsModel, ObjFieldModel } from '../share/subtable.model';
import { SubtableService } from '../share/subtable.service';

@Component({
  selector: 'app-subtable-main',
  templateUrl: './subtable-main.component.html',
  styleUrls: ['./subtable-main.component.scss']
})
export class SubtableMainComponent implements OnInit {
  layerCode: string;
  layerSubCode: string;
  businessCode: string;
  layer: any[] = [];
  _returnData: object = {};
  notShowingFields:string[]=[];
  childFields: LayerFieldsModel[] = [];
  // _data:any[]=[];
  currentObjFields: ObjFieldModel[] = [];
  showingData: any;
  selectboxTitleLayer: string = "search-widget-selectbox_title";

  constructor(
    // public activatedRoute: ActivatedRoute,
    // public routerService: Router,
    public translate: TranslateService,
    // public baseService: BasicService,
    // public LayerListService: LayerListService,
    public toast: ToastrService,
    private authService: AuthService,
    private subtableService: SubtableService
  ) { }

  ngOnInit() {
    this.loadListLayer();
    this.notShowingFields = ["id", "createdat", "code", "updatedat", "statusupdat", "shape", "objectid"];
  }
  onSelectLayer($event) {
    this.showingData = null;
    this.layerCode = $event.data.code;
    this.layerSubCode = $event.data.subCode;
    console.log($event.data)
    this.loadObjFieldsData();
  }
  loadListLayer() {
    try {
      this.subtableService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layer = result.data;
          console.log(this.layer)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  loadObjFieldsData() {
    try {
      this.subtableService.getListObjFieldsByCode(this.layerCode, this.layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentObjFields = result.data;
          // console.log(this.currentObjFields)
          // this.setValue();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  getdataObj() {
    if (!this.layerCode || !this.businessCode) {      
      this.toast.error('Vui lòng chọn loại DN và nhập mã DN/ Mã chi nhánh');
      return
    }
    try {
      this.subtableService.getInfoLayerById(this.layerCode, this.businessCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          
          this.showingData = result.data;
          this.setValue()
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(this.translate.instant("global_system_error"));
    }
  }
  setValue() {
    for (let item of this.currentObjFields) {
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }
  isNotShowData(key: string) {
    let showingData = ["Id", "ObjectId", "EconomicSectors", "CreatedAt", "UpdatedAt", "StatusUpdAt", "Shape"];
    if (showingData.includes(key)) return true;
    else return false;
  }
  checkType(data) {
    return typeof data;
  }
  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(" ");
    if (date.length == 1) return date[0];
    else return date[1]
  }
  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }
  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  // filterNotInputFields() {
  //   this._returnData = AutoFormProcess.FormatToShowing(this.showingData, true , this.childFields, this.notShowingFields);
  // }
  getLayerChildFields(layerCode, layerSubCode){
    this.subtableService.getListObjFieldsByCode(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.childFields = result.data as LayerFieldsModel[];
        // this.openModal();
        // this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}

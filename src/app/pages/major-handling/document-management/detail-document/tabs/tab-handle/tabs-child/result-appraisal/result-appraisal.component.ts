import { Component, OnInit } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'result-appraisal',
  templateUrl: './result-appraisal.component.html',
  styleUrls: ['./result-appraisal.component.scss']
})
export class ResultAppraisalComponent implements OnInit {
  layerFields: LayerFieldsModel[] = [];

  _returnData: object;
  _basicInforData: object;
  _detailInforData: object;
  _data: any;
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;

  _isCreatePopup: boolean = true;
  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  editedLongitude: string = "";
  editedLatitude: string = "";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(
    private layerListService: LayerListService,
    public translate: TranslateService,
    public toast: ToastrService,
    public authService: AuthService,
    private documentService: DocumentService,

  ) { }

  ngOnInit(): void {
    this.documentService.admstrProcedSectorObservable.subscribe(res => {
      if (res != null) {
        let layerCode = res.objClassCodeITD;
        let layerSubCode = res.objClassSubCodeITD;
        this.getLayerFields(layerCode, layerSubCode);
      }
    })
  }
  getLayerFields(layerCode, layerSubCode) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          console.log(this.layerFields)
          this.filterNotInputFields();
          // this.appliedFields = this.renderAppliedFields(this.layerFields);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this._data, this._isCreatePopup, this.layerFields, this._notShowingEditorFields);
    this._basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._returnData, this._basicInforData);
    console.log(this._returnData)
    console.log(this._basicInforData)
    console.log(this._detailInforData)

  }
  toggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }
  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }
  isValidCoordinates(value: string){
    if (isNaN(+value)) return false;
    else return true;
  }
}

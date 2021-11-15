import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'extended-zoning-form',
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss']
})
export class FormComponent implements OnInit {
  @Output() onMapView = new EventEmitter<any>();

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  layerFields: LayerFieldsModel[] = [];
  showFiledsList: LayerFieldsModel[] = [];
  resultList: any[] = [];

  constructor(public translate: TranslateService, private toast: ToastrService, private layerListService: LayerListService, private authService: AuthService) { }

  ngOnInit(): void {
  }

  subscribedFromSelectionEnterprise(data: any) {
    this.getLayerFields(data.layer.code.replace("Detail", ""), "");
    this.resultList = data.data.data;
  }

  getLayerFields(layerCode, layerSubCode) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          for (let data of this.resultList) {
            for (let field of this.layerFields) {
              if (data.name === field.code) {
                data.name = field.name;
              }
            }
          }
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

  viewInMap() {
    this.onMapView.emit();
  }

  viewDetail($event) {

  }

}

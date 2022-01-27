import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@core/services/main/main.service';
import { FilterCertificateModel } from '../../shared/models/certificate.model';
import { animate, style, transition, trigger } from '@angular/animations';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
  animations: [
    trigger('slideRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(200px)' }),
        animate(
          '500ms ease-in',
          style({ opacity: 1, transform: 'translateX(0)' })
        ),
      ]),
      transition(':leave', [
        animate(
          '500ms ease-in',
          style({ opacity: 0, transform: 'translateX(200px)' })
        ),
      ]),
    ]),
  ]
})
export class FilterComponent implements OnInit {
  code: string = "PBCertificate";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  filterObjFields: ObjectFieldModel[] = [];

  @Output() onFilter = new EventEmitter<object>();

  filterData: FilterCertificateModel = {
    status: "",
    actType: "",
    certType: "",
    active: ""
  };

  isHidden: boolean = true;

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService,
    private mainService: MainService) { 

    }

  ngOnChanges(): void {
    // this.setFilterData(this.filterData);
  }

  ngOnInit(): void {
    this.loadObjFields();
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
        this.filterObjFields = [];
        for (let objField of this.objFields) {
           if (objField.componentUI === "Combobox(SingleChoice)" && objField.code.toLowerCase() != "active") this.filterObjFields.push(objField)
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  setValue(data: FilterCertificateModel){
    for (let item of this.filterObjFields) {
      for (const [key, value] of Object.entries(data)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value ? value : "";
      }
    }
  }

  clickLink(){
    this.onFilter.emit(this.filterData);
  }

  show(filterData: FilterCertificateModel) {
    this.filterData = filterData;
    this.setValue(this.filterData)
    this.isHidden = false;
  }

  hide() {
    this.isHidden = true;
  }

  onSelect(objField: ObjectFieldModel) {
    this.filterData[Basic.lowercaseFirstLetter(objField.code)] = objField.value;
  }

  reset() {     
    this.filterData = {
      status: "",
      actType: "",
      certType: "",
      active: ""
    };
    this.setValue(this.filterData);
  }

  checkShowingResetBtn(){
    if (this.filterData.status) return true;
    if (this.filterData.actType) return true;
    if (this.filterData.certType) return true;
    if (this.filterData.active) return true;
    return false;
  }

}

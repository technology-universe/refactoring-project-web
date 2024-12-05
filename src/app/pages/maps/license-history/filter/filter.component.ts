import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@core/services/main/main.service';
import { animate, style, transition, trigger } from '@angular/animations';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { FilterLicenseHistoryModel } from '@app/pages/major-handling/shared/models/certificate.model';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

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
  ],
})
export class FilterComponent implements OnInit {
  code: string = 'PBCertLog';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  filterObjFields: ObjectFieldModel[] = [];

  @Output() onFilter = new EventEmitter<object>();

  filterData: FilterLicenseHistoryModel = {
    business: '',
    department: '',
    objClass: '',
    actType: '',
    admstrProced: '',
  };

  isHidden: boolean = true;

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private mainService: MainService
  ) {}

  ngOnInit(): void {
    this.loadObjFields();
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data.filter(
            (item) => item?.[ObjectFieldShowType.List]
          );
          this.filterObjFields = [];
          for (let objField of this.objFields) {
            if (
              objField.componentUI === 'Combobox(SingleChoice)' &&
              objField.code.toLowerCase() != 'active'
            )
              this.filterObjFields.push(objField);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  setValue(data: FilterLicenseHistoryModel) {
    for (let item of this.filterObjFields) {
      for (const [key, value] of Object.entries(data)) {
        if (item.code.toLowerCase() === key.toLowerCase())
          item.value = value ? value : '';
      }
    }
  }

  clickLink() {
    this.onFilter.emit(this.filterData);
  }

  show(filterData: FilterLicenseHistoryModel) {
    this.filterData = filterData;
    this.setValue(this.filterData);
    this.isHidden = false;
  }

  hide() {
    this.isHidden = true;
  }

  onSelect($event, objField: ObjectFieldModel) {
    this.filterData[Basic.lowercaseFirstLetter(objField.code)] = $event;
  }

  reset() {
    this.filterData = {
      business: '',
      department: '',
      objClass: '',
      actType: '',
      admstrProced: '',
    };
    this.setValue(this.filterData);
  }

  checkShowingResetBtn() {
    if (this.filterData.business) return true;
    if (this.filterData.department) return true;
    if (this.filterData.objClass) return true;
    if (this.filterData.actType) return true;
    if (this.filterData.admstrProced) return true;
    return false;
  }
}

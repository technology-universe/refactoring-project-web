import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'info-general',
  templateUrl: './info-general.component.html',
  styleUrls: ['./info-general.component.scss'],
  providers: [FormatDatePipe],
})
export class InfoGeneralComponent implements OnInit {
  //#region Input, Output

  @Input() complainLetter: any;
  @Input() objFields: any[] = [];
  @Input() selectedComplainLetterId: string = '';
  @Input() complainPBDocProcSteps: any[] = [];

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _complaintService: ComplaintService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.View);
  }

  getItem(item, fieldCode) {
    return item?.[Basic.lowercaseFirstLetter(fieldCode)] ?? '';
  }

  isNumber(value) {
    return !isNaN(value);
  }

  //#endregion
}

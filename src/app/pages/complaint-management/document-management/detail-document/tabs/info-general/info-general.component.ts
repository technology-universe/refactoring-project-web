import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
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

  @Input() complainLetterId: string;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  selectedComplainLetterId: string = '';
  objClassCode: string = 'ComplainLetter';
  objFields: any[] = [];
  showingData: any;
  complainPBDocProcSteps: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _complaintService: ComplaintService,
    private _layerListService: LayerListService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.selectedComplainLetterId = params.id2;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService.getLayerFields(this.objClassCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this._getComplainLetter(this.selectedComplainLetterId);
          this._getListComplainPBDocProcStep(this.selectedComplainLetterId);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getComplainLetter(id) {
    this._complaintService.getComplainLetter(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getListComplainPBDocProcStep(id) {
    this._complaintService
      .getListComplainPBDocProcStep('assignedAt', 'desc', '', {
        documentId: id,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.complainPBDocProcSteps = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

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

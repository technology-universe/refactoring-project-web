import { Component, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { DocType } from '@app/pages/major-handling/shared/models/document.model';
import { GenderService } from '@app/pages/category/shared/services/gender-category.service';
import { GenderModel } from '@app/pages/category/shared/models/gender.model';
import { SharedFormDataDataService } from '@app/pages/major-handling/shared/services/shared-data.service';

@Component({
  selector: 'info-personal',
  templateUrl: './info-personal.component.html',
  styleUrls: ['./info-personal.component.scss'],
  providers: [FormatDatePipe]
})
export class InfoPersonalComponent implements OnInit {
  // @Input('infoPersonalData') private _infoPersonalFormData: any;
  
  private _defaultFormValue: any;
  private _infoPersonalFormData: any;
  private _emptyDocType: DocType = new DocType;
  private _emptyGenderType: GenderModel = new GenderModel;

  actionFormGroup: FormGroup;
  listDocType: DocType[] = [];
  listGenderType: GenderModel[] = [];

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _documentService: DocumentService,
    private _genderService: GenderService,
    private _shareData: SharedFormDataDataService
  ) {
    let shareData$ = this._shareData.getInfoPersonalData().subscribe((data: any) => {
      this._infoPersonalFormData = (data) ? data : this._getFormDefaultValue();
      this._loadInitData();
      shareData$.unsubscribe();
    })
  }

  //#endregion

  //#region Lifecycle Hook
  // ngOnChanges(changes: SimpleChanges): void {
  //   this._infoPersonalFormData = changes._infoPersonalFormData.currentValue;
  //   this._loadInitData();
  // }

  ngOnInit(): void {
    this._initActionFormGroup();
  }

  private _initActionFormGroup() {
    this._emptyDocType.id = "";
    this._emptyGenderType.id = "";

    this.actionFormGroup = new FormGroup({
      fullName: new FormControl({ value: '', disabled: false }, [Validators.required]),
      genderType: new FormControl({ value: this._emptyGenderType.id, disabled: false }, [Validators.required]),
      dateOfBirth: new FormControl({ value: '', disabled: false }, [Validators.required]),
      addressPermanent: new FormControl({ value: '', disabled: false }, [Validators.required]),
      address: new FormControl({ value: '', disabled: false }, [Validators.required]),
      phoneNumber: new FormControl({ value: '', disabled: false }, [Validators.required]),
      email: new FormControl({ value: '', disabled: false }, [Validators.required]),
      docType: new FormControl({ value: this._emptyDocType.id, disabled: false }, [Validators.required]),
      docNumber: new FormControl({ value: '', disabled: false }, [Validators.required]),
      licensingDate: new FormControl({ value: '', disabled: false }, [Validators.required]),
      licensingPlace: new FormControl({ value: '', disabled: false }, [Validators.required]),
    });

    this._defaultFormValue = this.actionFormGroup.value;
  }

  private _getFormDefaultValue() {
    return {
      "fullName": "",
      "genderType": "",
      "dateOfBirth": "",
      "addressPermanent": "",
      "address": "",
      "phoneNumber": "",
      "email": "",
      "docType": "",
      "docNumber": "",
      "licensingDate": "",
      "licensingPlace": ""
    }
  }

  private _loadInitData() {
    this.actionFormGroup.get('fullName').setValue(this._infoPersonalFormData.fullName);
    this.actionFormGroup.get('dateOfBirth').setValue(this._infoPersonalFormData.dateOfBirth);
    this.actionFormGroup.get('addressPermanent').setValue(this._infoPersonalFormData.addressPermanent);
    this.actionFormGroup.get('address').setValue(this._infoPersonalFormData.address);
    this.actionFormGroup.get('phoneNumber').setValue(this._infoPersonalFormData.phoneNumber);
    this.actionFormGroup.get('email').setValue(this._infoPersonalFormData.email);
    this.actionFormGroup.get('docNumber').setValue(this._infoPersonalFormData.docNumber);
    this.actionFormGroup.get('licensingDate').setValue(this._infoPersonalFormData.licensingDate);
    this.actionFormGroup.get('licensingPlace').setValue(this._infoPersonalFormData.licensingPlace);
    
    this._loadListDocType();
    this._loadListGenderType();
  }

  //#endregion

  //#region Data

  private _loadListDocType() {
    this._documentService.getListDocType().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listDocType = result.data;
        this.actionFormGroup.get('docType').setValue(this._infoPersonalFormData.docType);
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _loadListGenderType() {
    this._genderService.getAllGenders().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listGenderType = result.data;
        this.actionFormGroup.get('genderType').setValue(this._infoPersonalFormData.genderType);
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  //#endregion

  //#region Event

  handleChangeDocType($event) {
    const data = $event.data as DocType;
    this.actionFormGroup.get('docType').setValue(data);
  }

  handleChangeGenderType($event) {
    const data = $event.data as GenderModel;
    this.actionFormGroup.get('genderType').setValue(data);
  }

  //#endregion

  //#region Method

  getFormData(): any {
    const data = this.actionFormGroup.getRawValue();
    return data;
  }

  isInvalid(): boolean {
    return this.actionFormGroup.invalid;
  }

  resetFormData(): any {
    this.actionFormGroup.reset(this._defaultFormValue);
  }

  //#endregion

}
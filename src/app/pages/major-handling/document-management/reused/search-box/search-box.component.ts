import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'search-box',
  templateUrl: './search-box.component.html',
  styleUrls: ['./search-box.component.scss']
})
export class SearchBoxDocumentComponent implements OnInit {
  actionFormGroup: FormGroup;
  typeInput: string = "text";
  constructor() {
    this.actionFormGroup = new FormGroup({
      unit: new FormControl(''),
      sectors: new FormControl(''),
      type: new FormControl(''),
      deparmant: new FormControl(''),
      receiptNumber: new FormControl(''),
      fromDate: new FormControl(''),
      district: new FormControl(''),
      ward: new FormControl(''),
      namePersonSubmit: new FormControl(''),
      organization: new FormControl(''),
      typeSubmit: new FormControl(''),
      toDate: new FormControl(''),
    });
  }

  ngOnInit(): void {
  }
  get unit() {
    return this.actionFormGroup.get('unit');
  }
  get sectors() {
    return this.actionFormGroup.get('sectors');
  }
  get type() {
    return this.actionFormGroup.get('type');
  }
  get organization() {
    return this.actionFormGroup.get('organization');
  }
  get toDate() {
    return this.actionFormGroup.get('toDate');
  }
  get typeSubmit() {
    return this.actionFormGroup.get('typeSubmit');
  }
  get deparmant() {
    return this.actionFormGroup.get('deparmant');
  }
  get receiptNumber() {
    return this.actionFormGroup.get('receiptNumber');
  }
  get fromDate() {
    return this.actionFormGroup.get('fromDate');
  }
  get district() {
    return this.actionFormGroup.get('district');
  }
  get ward() {
    return this.actionFormGroup.get('ward');
  }
  get namePersonSubmit() {
    return this.actionFormGroup.get('namePersonSubmit');
  }
}

import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'search-box',
  templateUrl: './search-box.component.html',
  styleUrls: ['./search-box.component.scss']
})
export class SearchBoxDocumentComponent implements OnInit {
  actionFormGroup: FormGroup;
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
  get firstName() {
    return this.actionFormGroup.get('firstName');
  }
  get lastName() {
    return this.actionFormGroup.get('lastName');
  }
  get email() {
    return this.actionFormGroup.get('email');
  }
  get phone() {
    return this.actionFormGroup.get('phone');
  }
  get secondPhone() {
    return this.actionFormGroup.get('secondPhone');
  }
  get avatarUrl() {
    return this.actionFormGroup.get('avatarUrl');
  }
  get address() {
    return this.actionFormGroup.get('address');
  }
  get birthday() {
    return this.actionFormGroup.get('birthday');
  }
  get gender() {
    return this.actionFormGroup.get('gender');
  }
}

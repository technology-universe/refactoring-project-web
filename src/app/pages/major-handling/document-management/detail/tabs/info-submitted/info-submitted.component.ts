import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'info-submitted',
  templateUrl: './info-submitted.component.html',
  styleUrls: ['./info-submitted.component.scss']
})
export class InfoSubmittedComponent implements OnInit {
  actionFormGroup: FormGroup;

  constructor() {
    this.actionFormGroup = new FormGroup({
      applicantName: new FormControl({value:'', disabled:true}),
      typeDoc: new FormControl({value:'', disabled:true}),
      idNumber: new FormControl({value:'', disabled:true}),
      placeIssue: new FormControl({value:'', disabled:true}),
      birthDate: new FormControl({value:'', disabled:true}),
      gender: new FormControl({value:'', disabled:true}),
      permanentAddress: new FormControl({value:'', disabled:true}),
      phoneNumber: new FormControl({value:'', disabled:true}),
      landline: new FormControl({value:'', disabled:true}),
      email: new FormControl({ value: '', disabled: true }),
      issuedDate: new FormControl({value:'', disabled:true}),
      contactInformation: new FormControl({value:'', disabled:true}),
      
    });
   }

  ngOnInit(): void {
  }

}

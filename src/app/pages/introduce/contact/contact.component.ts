import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Validator } from '@app/core/lib/validator';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
})
export class ContactComponent implements OnInit {
  formGroup: FormGroup;
  get name() {
    return this.formGroup.get('name');
  }
  get email() {
    return this.formGroup.get('email');
  }
  get phone() {
    return this.formGroup.get('phone');
  }
  get note() {
    return this.formGroup.get('note');
  }
  constructor(private _toastService: ToastrService) {}

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      name: new FormControl('', []),
      email: new FormControl('', []),
      phone: new FormControl('', []),
      note: new FormControl('', []),
    });
  }

  handleSubmit($event) {
    const name = this.name.value;
    const email = this.email.value;
    const phone = this.phone.value;

    if (!name || !email || !phone) {
      this._toastService.warning('Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    this._toastService.success('Hệ thống ghi nhận thông tin. Xin cảm ơn!');
    this.formGroup.reset();
  }
}

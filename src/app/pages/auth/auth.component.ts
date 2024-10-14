import { Component, OnInit } from '@angular/core';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { isSTG } from '@app/core/lib/check-province-code';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
})
export class AuthComponent implements OnInit {
  readonly INFORMATION = GlobalVariables.information;
  isSTG = isSTG;

  ngOnInit(): void {}
}

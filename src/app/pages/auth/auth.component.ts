import { Component, OnInit } from '@angular/core';
import { GlobalVariables } from '@app/core/constant/global-variables';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
})
export class AuthComponent implements OnInit {
  readonly INFORMATION = GlobalVariables.information;

  ngOnInit(): void {}
}

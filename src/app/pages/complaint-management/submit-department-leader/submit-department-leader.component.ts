import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-submit-department-leader',
  templateUrl: './submit-department-leader.component.html',
  styleUrls: ['./submit-department-leader.component.scss'],
})
export class SubmitDepartmentLeaderComponent implements OnInit {
  baseStepCode: string = 'COMPLAIN_LEADER_DEPARMENT_COORDINATE';

  constructor() {}

  ngOnInit(): void {}

  handleChangeTab($event) {}
}

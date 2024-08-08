import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantDenounceManagementComponent } from './applicant-denounce-management.component';

describe('ApplicantDenounceManagementComponent', () => {
  let component: ApplicantDenounceManagementComponent;
  let fixture: ComponentFixture<ApplicantDenounceManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApplicantDenounceManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicantDenounceManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

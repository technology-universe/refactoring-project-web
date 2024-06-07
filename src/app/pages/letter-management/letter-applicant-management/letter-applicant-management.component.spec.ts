import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LetterApplicantManagementComponent } from './letter-applicant-management.component';

describe('LetterApplicantManagementComponent', () => {
  let component: LetterApplicantManagementComponent;
  let fixture: ComponentFixture<LetterApplicantManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LetterApplicantManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LetterApplicantManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

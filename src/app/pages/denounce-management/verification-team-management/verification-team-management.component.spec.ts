import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerificationTeamManagementComponent } from './verification-team-management.component';

describe('VerificationTeamManagementComponent', () => {
  let component: VerificationTeamManagementComponent;
  let fixture: ComponentFixture<VerificationTeamManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VerificationTeamManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VerificationTeamManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

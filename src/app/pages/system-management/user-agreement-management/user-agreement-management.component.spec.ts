import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserAgreementManagementComponent } from './user-agreement-management.component';

describe('UserAgreementComponent', () => {
  let component: UserAgreementManagementComponent;
  let fixture: ComponentFixture<UserAgreementManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserAgreementManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserAgreementManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

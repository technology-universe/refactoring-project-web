import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportFormManagementComponent } from './report-form-management.component';

describe('ReportFormManagementComponent', () => {
  let component: ReportFormManagementComponent;
  let fixture: ComponentFixture<ReportFormManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportFormManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportFormManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportDetailInspectionComponent } from './report-detail-inspection.component';

describe('ReportDetailInspectionComponent', () => {
  let component: ReportDetailInspectionComponent;
  let fixture: ComponentFixture<ReportDetailInspectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportDetailInspectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportDetailInspectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

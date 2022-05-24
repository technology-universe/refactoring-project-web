import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormReportLoadComponent } from './form-report-load.component';

describe('FormReportLoadComponent', () => {
  let component: FormReportLoadComponent;
  let fixture: ComponentFixture<FormReportLoadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormReportLoadComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormReportLoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

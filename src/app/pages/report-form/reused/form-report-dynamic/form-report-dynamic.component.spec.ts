import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormReportDynamicComponent } from './form-report-dynamic.component';

describe('FormReportLoadComponent', () => {
  let component: FormReportDynamicComponent;
  let fixture: ComponentFixture<FormReportDynamicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormReportDynamicComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormReportDynamicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

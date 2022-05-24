import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormReportDesignComponent } from './form-report-design.component';

describe('FormReportDesignComponent', () => {
  let component: FormReportDesignComponent;
  let fixture: ComponentFixture<FormReportDesignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormReportDesignComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormReportDesignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

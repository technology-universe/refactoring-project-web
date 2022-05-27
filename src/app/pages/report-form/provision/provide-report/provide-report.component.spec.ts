import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProvideReportComponent } from './provide-report.component';

describe('ProvideReportComponent', () => {
  let component: ProvideReportComponent;
  let fixture: ComponentFixture<ProvideReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProvideReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProvideReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicReportFormComponent } from './public-report-form.component';

describe('PublicReportFormComponent', () => {
  let component: PublicReportFormComponent;
  let fixture: ComponentFixture<PublicReportFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PublicReportFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PublicReportFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

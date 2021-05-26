import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportSaveModalComponent } from './report-save-modal.component';

describe('ReportSaveModalComponent', () => {
  let component: ReportSaveModalComponent;
  let fixture: ComponentFixture<ReportSaveModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportSaveModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportSaveModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportResultModalComponent } from './export-result-modal.component';

describe('ExportResultModalComponent', () => {
  let component: ExportResultModalComponent;
  let fixture: ComponentFixture<ExportResultModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExportResultModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExportResultModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmstrProcedSelectionModalComponent } from './admstr-proced-selection-modal.component';

describe('AdmstrProcedSelectionModalComponent', () => {
  let component: AdmstrProcedSelectionModalComponent;
  let fixture: ComponentFixture<AdmstrProcedSelectionModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmstrProcedSelectionModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmstrProcedSelectionModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

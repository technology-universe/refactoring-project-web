import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DenounceDocProcStepComponent } from './denounce-doc-proc-step.component';

describe('DenounceDocProcStepComponent', () => {
  let component: DenounceDocProcStepComponent;
  let fixture: ComponentFixture<DenounceDocProcStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DenounceDocProcStepComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DenounceDocProcStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViolationLetterDocProcStepComponent } from './violation-letter-doc-proc-step.component';

describe('ViolationLetterDocProcStepComponent', () => {
  let component: ViolationLetterDocProcStepComponent;
  let fixture: ComponentFixture<ViolationLetterDocProcStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViolationLetterDocProcStepComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViolationLetterDocProcStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

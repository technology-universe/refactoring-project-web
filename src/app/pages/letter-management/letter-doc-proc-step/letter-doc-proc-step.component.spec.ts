import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LetterDocProcStepComponent } from './letter-doc-proc-step.component';

describe('LetterDocProcStepComponent', () => {
  let component: LetterDocProcStepComponent;
  let fixture: ComponentFixture<LetterDocProcStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LetterDocProcStepComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LetterDocProcStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

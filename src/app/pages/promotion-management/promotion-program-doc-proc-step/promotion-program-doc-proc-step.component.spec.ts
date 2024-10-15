import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromotionProgramDocProcStepComponent } from './promotion-program-doc-proc-step.component';

describe('PromotionProgramDocProcStepComponent', () => {
  let component: PromotionProgramDocProcStepComponent;
  let fixture: ComponentFixture<PromotionProgramDocProcStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PromotionProgramDocProcStepComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PromotionProgramDocProcStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

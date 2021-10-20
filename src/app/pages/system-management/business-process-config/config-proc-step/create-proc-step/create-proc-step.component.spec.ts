import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateProcStepComponent } from './create-proc-step.component';

describe('CreateProcStepComponent', () => {
  let component: CreateProcStepComponent;
  let fixture: ComponentFixture<CreateProcStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateProcStepComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateProcStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

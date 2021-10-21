import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigProcStepComponent } from './config-proc-step.component';

describe('ConfigProcStepComponent', () => {
  let component: ConfigProcStepComponent;
  let fixture: ComponentFixture<ConfigProcStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfigProcStepComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigProcStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

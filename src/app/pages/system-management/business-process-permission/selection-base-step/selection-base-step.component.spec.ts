import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectionBaseStepComponent } from './selection-base-step.component';

describe('SelectionBaseStepComponent', () => {
  let component: SelectionBaseStepComponent;
  let fixture: ComponentFixture<SelectionBaseStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectionBaseStepComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionBaseStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

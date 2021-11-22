import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanTargetCreateComponent } from './plan-target-create.component';

describe('PlanTargetCreateComponent', () => {
  let component: PlanTargetCreateComponent;
  let fixture: ComponentFixture<PlanTargetCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PlanTargetCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanTargetCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

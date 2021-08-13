import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanningTimeComponent } from './planning-time.component';

describe('PlanningTimeComponent', () => {
  let component: PlanningTimeComponent;
  let fixture: ComponentFixture<PlanningTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PlanningTimeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanningTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

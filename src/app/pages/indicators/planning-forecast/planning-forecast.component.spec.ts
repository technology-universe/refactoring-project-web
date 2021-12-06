import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanningForecastComponent } from './planning-forecast.component';

describe('PlanningForecastComponent', () => {
  let component: PlanningForecastComponent;
  let fixture: ComponentFixture<PlanningForecastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PlanningForecastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanningForecastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

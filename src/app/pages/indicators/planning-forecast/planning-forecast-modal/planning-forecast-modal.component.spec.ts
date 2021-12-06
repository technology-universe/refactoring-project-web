import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanningForecastModalComponent } from './planning-forecast-modal.component';

describe('PlanningForecastComponent', () => {
  let component: PlanningForecastModalComponent;
  let fixture: ComponentFixture<PlanningForecastModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PlanningForecastModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanningForecastModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

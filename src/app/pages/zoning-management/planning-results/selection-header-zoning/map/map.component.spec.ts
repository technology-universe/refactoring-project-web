import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapPlanningResultsComponent } from './map.component';

describe('MapPlanningResultsComponent', () => {
  let component: MapPlanningResultsComponent;
  let fixture: ComponentFixture<MapPlanningResultsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MapPlanningResultsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MapPlanningResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

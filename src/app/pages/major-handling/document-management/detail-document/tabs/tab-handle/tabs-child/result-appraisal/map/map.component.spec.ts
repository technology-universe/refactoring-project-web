import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapAppraisalComponent } from './map.component';

describe('MapComponent', () => {
  let component: MapAppraisalComponent;
  let fixture: ComponentFixture<MapAppraisalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MapAppraisalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MapAppraisalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

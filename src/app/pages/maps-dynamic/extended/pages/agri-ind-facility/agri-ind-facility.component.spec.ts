import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgrialIndustrialFacilityComponent } from './agri-ind-facility.component';

describe('AgrialIndustrialFacilityComponent', () => {
  let component: AgrialIndustrialFacilityComponent;
  let fixture: ComponentFixture<AgrialIndustrialFacilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AgrialIndustrialFacilityComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgrialIndustrialFacilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

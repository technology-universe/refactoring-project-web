import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ElectricityEnergyDetailComponent } from './electricity-energy-detail.component';

describe('ElectricityEnergyDetailComponent', () => {
  let component: ElectricityEnergyDetailComponent;
  let fixture: ComponentFixture<ElectricityEnergyDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ElectricityEnergyDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ElectricityEnergyDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

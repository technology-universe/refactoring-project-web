import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ElectricityEnergyDetailDetailComponent } from './electricity-energy-detail-detail.component';

describe('ElectricityEnergyDetailDetailComponent', () => {
  let component: ElectricityEnergyDetailDetailComponent;
  let fixture: ComponentFixture<ElectricityEnergyDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ElectricityEnergyDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ElectricityEnergyDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

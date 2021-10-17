import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ElectricityEnergyComponent } from './electricity-energy.component';

describe('ElectricityEnergyComponent', () => {
  let component: ElectricityEnergyComponent;
  let fixture: ComponentFixture<ElectricityEnergyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ElectricityEnergyComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ElectricityEnergyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

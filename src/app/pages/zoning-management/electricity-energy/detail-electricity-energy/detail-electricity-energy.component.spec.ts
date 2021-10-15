import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailElectricityEnergyComponent } from './detail-electricity-energy.component';

describe('DetailElectricityEnergyComponent', () => {
  let component: DetailElectricityEnergyComponent;
  let fixture: ComponentFixture<DetailElectricityEnergyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailElectricityEnergyComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailElectricityEnergyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

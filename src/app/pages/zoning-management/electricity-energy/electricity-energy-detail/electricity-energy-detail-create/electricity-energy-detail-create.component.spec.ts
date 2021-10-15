import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ElectricityEnergyDetailCreateComponent } from './electricity-energy-detail-create.component';

describe('ElectricityEnergyDetailCreateComponent', () => {
  let component: ElectricityEnergyDetailCreateComponent;
  let fixture: ComponentFixture<ElectricityEnergyDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ElectricityEnergyDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ElectricityEnergyDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

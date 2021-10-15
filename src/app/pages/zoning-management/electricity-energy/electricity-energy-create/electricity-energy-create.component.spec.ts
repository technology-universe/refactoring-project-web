import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ElectricityEnergyCreateComponent } from './electricity-energy-create.component';

describe('ElectricityEnergyCreateComponent', () => {
  let component: ElectricityEnergyCreateComponent;
  let fixture: ComponentFixture<ElectricityEnergyCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ElectricityEnergyCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ElectricityEnergyCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

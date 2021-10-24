import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiningMineralComponent } from './mining-mineral.component';

describe('MiningMineralComponent', () => {
  let component: MiningMineralComponent;
  let fixture: ComponentFixture<MiningMineralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MiningMineralComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MiningMineralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

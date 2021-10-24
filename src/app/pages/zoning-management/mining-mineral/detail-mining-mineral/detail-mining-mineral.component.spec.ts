import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailMiningMineralComponent } from './detail-mining-mineral.component';

describe('DetailMiningMineralComponent', () => {
  let component: DetailMiningMineralComponent;
  let fixture: ComponentFixture<DetailMiningMineralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailMiningMineralComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailMiningMineralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiningMineralDetailComponent } from './mining-mineral-detail.component';

describe('MiningMineralDetailComponent', () => {
  let component: MiningMineralDetailComponent;
  let fixture: ComponentFixture<MiningMineralDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MiningMineralDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MiningMineralDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

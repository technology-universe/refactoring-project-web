import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiningMineralDetailDetailComponent } from './mining-mineral-detail-detail.component';

describe('MiningMineralDetailDetailComponent', () => {
  let component: MiningMineralDetailDetailComponent;
  let fixture: ComponentFixture<MiningMineralDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MiningMineralDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MiningMineralDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

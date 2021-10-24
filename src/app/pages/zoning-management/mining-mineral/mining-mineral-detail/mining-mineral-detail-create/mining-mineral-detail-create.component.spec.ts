import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiningMineralDetailCreateComponent } from './mining-mineral-detail-create.component';

describe('MiningMineralDetailCreateComponent', () => {
  let component: MiningMineralDetailCreateComponent;
  let fixture: ComponentFixture<MiningMineralDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MiningMineralDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MiningMineralDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

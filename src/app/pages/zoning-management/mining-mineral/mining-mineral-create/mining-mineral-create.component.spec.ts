import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiningMineralCreateComponent } from './mining-mineral-create.component';

describe('MiningMineralCreateComponent', () => {
  let component: MiningMineralCreateComponent;
  let fixture: ComponentFixture<MiningMineralCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MiningMineralCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MiningMineralCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

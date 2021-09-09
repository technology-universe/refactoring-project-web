import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TradeSectorComponent } from './trade-sector.component';

describe('TradeSectorComponent', () => {
  let component: TradeSectorComponent;
  let fixture: ComponentFixture<TradeSectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TradeSectorComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TradeSectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

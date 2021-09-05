import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TradeSectorDetailComponent } from './trade-sector-detail.component';

describe('TradeSectorDetailComponent', () => {
  let component: TradeSectorDetailComponent;
  let fixture: ComponentFixture<TradeSectorDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TradeSectorDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TradeSectorDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

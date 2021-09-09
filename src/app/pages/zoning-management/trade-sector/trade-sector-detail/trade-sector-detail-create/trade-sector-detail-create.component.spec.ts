import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TradeSectorDetailCreateComponent } from './trade-sector-detail-create.component';

describe('TradeSectorDetailCreateComponent', () => {
  let component: TradeSectorDetailCreateComponent;
  let fixture: ComponentFixture<TradeSectorDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TradeSectorDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TradeSectorDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

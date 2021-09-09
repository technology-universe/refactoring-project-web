import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TradeSectorCreateComponent } from './trade-sector-create.component';

describe('TradeSectorCreateComponent', () => {
  let component: TradeSectorCreateComponent;
  let fixture: ComponentFixture<TradeSectorCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TradeSectorCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TradeSectorCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

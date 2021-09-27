import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailSupermarketComponent } from './detail-supermarket.component';

describe('DetailSupermarketComponent', () => {
  let component: DetailSupermarketComponent;
  let fixture: ComponentFixture<DetailSupermarketComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailSupermarketComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailSupermarketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocalPromotionComponent } from './local-promotion.component';

describe('LocalPromotionComponent', () => {
  let component: LocalPromotionComponent;
  let fixture: ComponentFixture<LocalPromotionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LocalPromotionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LocalPromotionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

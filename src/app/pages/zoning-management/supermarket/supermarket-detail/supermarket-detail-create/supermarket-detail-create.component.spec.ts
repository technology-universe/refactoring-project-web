import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupermarketDetailCreateComponent } from './supermarket-detail-create.component';

describe('SupermarketDetailCreateComponent', () => {
  let component: SupermarketDetailCreateComponent;
  let fixture: ComponentFixture<SupermarketDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupermarketDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupermarketDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

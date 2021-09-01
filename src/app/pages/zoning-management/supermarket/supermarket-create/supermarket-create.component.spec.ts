import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupermarketCreateComponent } from './supermarket-create.component';

describe('SupermarketCreateComponent', () => {
  let component: SupermarketCreateComponent;
  let fixture: ComponentFixture<SupermarketCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupermarketCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupermarketCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

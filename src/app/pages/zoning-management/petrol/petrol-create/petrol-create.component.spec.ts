import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PetrolCreateComponent } from './petrol-create.component';

describe('PetrolCreateComponent', () => {
  let component: PetrolCreateComponent;
  let fixture: ComponentFixture<PetrolCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PetrolCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PetrolCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

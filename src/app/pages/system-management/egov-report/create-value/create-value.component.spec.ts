import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateValueComponent } from './create-value.component';

describe('CreateComponent', () => {
  let component: CreateValueComponent;
  let fixture: ComponentFixture<CreateValueComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateValueComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateValueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

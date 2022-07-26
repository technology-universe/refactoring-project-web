import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EFormResponseComponent } from './e-form-response.component';

describe('EFormResponseComponent', () => {
  let component: EFormResponseComponent;
  let fixture: ComponentFixture<EFormResponseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EFormResponseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EFormResponseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

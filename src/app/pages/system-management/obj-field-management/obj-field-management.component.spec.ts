import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjClassComponent } from './obj-field-management.component';

describe('ObjClassComponent', () => {
  let component: ObjClassComponent;
  let fixture: ComponentFixture<ObjClassComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObjClassComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjClassComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

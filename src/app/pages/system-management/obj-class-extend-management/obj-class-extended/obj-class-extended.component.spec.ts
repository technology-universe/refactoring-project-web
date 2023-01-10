import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjClassExtendedComponent } from './obj-class-extended.component';

describe('ObjClassExtendedComponent', () => {
  let component: ObjClassExtendedComponent;
  let fixture: ComponentFixture<ObjClassExtendedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObjClassExtendedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjClassExtendedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

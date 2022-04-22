import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjFieldConfigComponent } from './obj-field-config.component';

describe('ObjFieldConfigComponent', () => {
  let component: ObjFieldConfigComponent;
  let fixture: ComponentFixture<ObjFieldConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObjFieldConfigComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjFieldConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

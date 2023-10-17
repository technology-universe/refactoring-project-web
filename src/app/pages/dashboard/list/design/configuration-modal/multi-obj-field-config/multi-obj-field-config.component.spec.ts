import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiObjFieldConfigComponent } from './multi-obj-field-config.component';

describe('MultiObjFieldConfigComponent', () => {
  let component: MultiObjFieldConfigComponent;
  let fixture: ComponentFixture<MultiObjFieldConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiObjFieldConfigComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiObjFieldConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

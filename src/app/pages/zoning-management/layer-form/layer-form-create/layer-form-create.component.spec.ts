import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerFormCreateComponent } from './layer-form-create.component';

describe('LayerFormCreateComponent', () => {
  let component: LayerFormCreateComponent;
  let fixture: ComponentFixture<LayerFormCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayerFormCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerFormCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

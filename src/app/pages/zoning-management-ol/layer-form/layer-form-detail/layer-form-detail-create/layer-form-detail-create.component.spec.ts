import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerFormDetailCreateComponent } from './layer-form-detail-create.component';

describe('LayerFormDetailCreateComponent', () => {
  let component: LayerFormDetailCreateComponent;
  let fixture: ComponentFixture<LayerFormDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayerFormDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerFormDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

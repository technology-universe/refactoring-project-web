import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerFormDetailComponent } from './layer-form-detail.component';

describe('LayerFormDetailComponent', () => {
  let component: LayerFormDetailComponent;
  let fixture: ComponentFixture<LayerFormDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayerFormDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerFormDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

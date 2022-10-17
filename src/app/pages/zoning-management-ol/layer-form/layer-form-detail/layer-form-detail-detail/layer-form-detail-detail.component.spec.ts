import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerFormDetailDetailComponent } from './layer-form-detail-detail.component';

describe('LayerFormDetailDetailComponent', () => {
  let component: LayerFormDetailDetailComponent;
  let fixture: ComponentFixture<LayerFormDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayerFormDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerFormDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
